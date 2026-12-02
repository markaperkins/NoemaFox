/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "mozilla/browser/NimbusFeatures.h"
#include "mozilla/browser/NimbusFeatureManifest.h"

namespace mozilla {

bool NimbusFeatures::GetBool(const nsACString& aFeatureId,
                             const nsACString& aVariable, bool aDefault) {
  auto prefName = GetNimbusFallbackPrefName(aFeatureId, aVariable);
  return prefName.isSome() ? Preferences::GetBool(prefName->get(), aDefault)
                           : aDefault;
}

int NimbusFeatures::GetInt(const nsACString& aFeatureId,
                           const nsACString& aVariable, int aDefault) {
  auto prefName = GetNimbusFallbackPrefName(aFeatureId, aVariable);
  return prefName.isSome() ? Preferences::GetInt(prefName->get(), aDefault)
                           : aDefault;
}

nsresult NimbusFeatures::OnUpdate(const nsACString& aFeatureId,
                                  const nsACString& aVariable,
                                  PrefChangedFunc aUserCallback,
                                  void* aUserData) {
  auto prefName = GetNimbusFallbackPrefName(aFeatureId, aVariable);
  return prefName.isSome()
             ? Preferences::RegisterCallback(aUserCallback, *prefName, aUserData)
             : NS_OK;
}

nsresult NimbusFeatures::OffUpdate(const nsACString& aFeatureId,
                                   const nsACString& aVariable,
                                   PrefChangedFunc aUserCallback,
                                   void* aUserData) {
  auto prefName = GetNimbusFallbackPrefName(aFeatureId, aVariable);
  return prefName.isSome()
             ? Preferences::UnregisterCallback(aUserCallback, *prefName, aUserData)
             : NS_OK;
}

nsresult NimbusFeatures::RecordExposureEvent(const nsACString&, bool) {
  return NS_ERROR_NOT_AVAILABLE;
}

}  // namespace mozilla
