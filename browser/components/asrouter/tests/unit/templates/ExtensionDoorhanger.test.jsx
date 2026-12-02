import { CFRMessageProvider } from "modules/CFRMessageProvider.sys.mjs";
import CFRDoorhangerSchema from "content-src/templates/CFR/templates/ExtensionDoorhanger.schema.json";
import CFRChicletSchema from "content-src/templates/CFR/templates/CFRUrlbarChiclet.schema.json";
import InfoBarSchema from "content-src/templates/CFR/templates/InfoBar.schema.json";

const SCHEMAS = {
  cfr_urlbar_chiclet: CFRChicletSchema,
  cfr_doorhanger: CFRDoorhangerSchema,
  milestone_message: CFRDoorhangerSchema,
  infobar: InfoBarSchema,
};

const DEFAULT_CONTENT = {
  layout: "icon_and_message",
  category: "dummyCategory",
  bucket_id: "some_bucket_id",
  notification_text: "Recommendation",
  heading_text: "Recommended Extension",
  info_icon: {
    label: { attributes: { tooltiptext: "Why am I seeing this" } },
    sumo_path: "extensionrecommendations",
  },
  icon: "chrome://browser/skin/trending.svg",
  text: "Description of addon",
  buttons: {
    primary: {
      label: {
        value: "Add Now",
        attributes: { accesskey: "A" },
      },
      action: {
        type: "CANCEL",
      },
    },
    secondary: [
      {
        label: {
          value: "Not Now",
          attributes: { accesskey: "N" },
        },
        action: { type: "CANCEL" },
      },
    ],
  },
};

const L10N_CONTENT = {
  layout: "icon_and_message",
  category: "dummyL10NCategory",
  bucket_id: "some_bucket_id",
  notification_text: { string_id: "notification_text_id" },
  heading_text: { string_id: "heading_text_id" },
  info_icon: {
    label: { string_id: "why_seeing_this" },
    sumo_path: "extensionrecommendations",
  },
  icon: "chrome://browser/skin/trending.svg",
  text: { string_id: "text_id" },
  buttons: {
    primary: {
      label: { string_id: "btn_ok_id" },
      action: {
        type: "CANCEL",
      },
    },
    secondary: [
      {
        label: { string_id: "btn_cancel_id" },
        action: { type: "CANCEL" },
      },
    ],
  },
};

describe("ExtensionDoorhanger", () => {
  const template = {
    id: "FEATURE_DOORHANGER_FIXTURE",
    template: "cfr_doorhanger",
  };

  it("should validate DEFAULT_CONTENT", () => {
    assert.jsonSchema(
      { ...template, content: DEFAULT_CONTENT },
      CFRDoorhangerSchema
    );
  });
  it("should validate L10N_CONTENT", () => {
    assert.jsonSchema(
      { ...template, content: L10N_CONTENT },
      CFRDoorhangerSchema
    );
  });
  it("does not include browsing-based add-on promotions", async () => {
    const messages = await CFRMessageProvider.getMessages();
    assert.ok(
      messages.every(
        message => message.content.layout !== "addon_recommendation"
      )
    );
  });
  it("should validate all messages from CFRMessageProvider", async () => {
    const messages = await CFRMessageProvider.getMessages();
    messages.forEach(msg => assert.jsonSchema(msg, SCHEMAS[msg.template]));
  });
});
