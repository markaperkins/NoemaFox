/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";
import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { FeatureManifest } from "resource://nimbus/FeatureManifest.sys.mjs";

export const EnrollmentType = Object.freeze({
  EXPERIMENT: "experiment",
  ROLLOUT: "rollout",
});

const PROFILE_ID_PREF = "browser.profiles.localId";

export const ExperimentAPI = {
  enabled: false,

  get profileId() {
    if (Services.appinfo.processType !== Services.appinfo.PROCESS_TYPE_DEFAULT) {
      throw new Error("The local profile identifier is only available in the parent process");
    }
    let id = Services.prefs.getStringPref(PROFILE_ID_PREF, "");
    if (!id) {
      id = Services.prefs.getStringPref("nimbus.profileId", "") ||
        Services.uuid.generateUUID().toString().slice(1, -1);
      Services.prefs.setStringPref(PROFILE_ID_PREF, id);
      Services.prefs.clearUserPref("nimbus.profileId");
    }
    return id;
  },
};

export class _ExperimentFeature {
  constructor(featureId, manifest = FeatureManifest[featureId]) {
    this.featureId = featureId;
    this.manifest = manifest;
    this.prefGetters = {};
    this.listeners = new Set();
    for (const [key, { type, fallbackPref }] of Object.entries(manifest?.variables ?? {})) {
      if (fallbackPref) {
        XPCOMUtils.defineLazyPreferenceGetter(
          this.prefGetters, key, fallbackPref, null,
          () => {
            for (const listener of this.listeners) {
              listener(this.featureId, "pref-updated");
            }
          },
          type === "json" ? value => {
            try {
              return value ? JSON.parse(value) : undefined;
            } catch (error) {
              console.error(error);
              return undefined;
            }
          } : value => value
        );
      }
    }
  }

  getFallbackPrefName(variable) {
    return this.manifest?.variables?.[variable]?.fallbackPref;
  }

  async ready() {}

  getAllVariables({ defaultValues = null } = {}) {
    return { ...this.prefGetters, ...defaultValues };
  }

  getVariable(variable) {
    if (!this.manifest?.variables?.[variable] &&
        (Cu.isInAutomation || AppConstants.NIGHTLY_BUILD)) {
      throw new Error(
        `Feature variable "${this.featureId}.${variable}" is missing from FeatureManifest.yaml`
      );
    }
    return this.prefGetters[variable];
  }

  getEnrollmentMetadata() {
    return null;
  }

  getAllEnrollments() {
    return [];
  }

  getAllEnrollmentMetadata() {
    return [];
  }

  recordExposureEvent() {}

  onUpdate(callback) {
    for (const key of Object.keys(this.prefGetters)) {
      void this.prefGetters[key];
    }
    this.listeners.add(callback);
  }

  offUpdate(callback) {
    this.listeners.delete(callback);
  }
}

export const NimbusFeatures = {};
for (const feature of Object.keys(FeatureManifest)) {
  ChromeUtils.defineLazyGetter(NimbusFeatures, feature, () => new _ExperimentFeature(feature));
}
