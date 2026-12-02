/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

add_task(async function test_manual_alt_text_survives_pdf_save() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["pdfjs.annotationEditorMode", 0],
      ["pdfjs.enableUpdatedAddImage", true],
      ["pdfjs.enableNewAltTextWhenAddingImage", true],
      ["pdfjs.enableGuessAltText", true],
      ["pdfjs.enableAltTextModelDownload", true],
    ],
  });

  const image = await IOUtils.read(getTestFilePath("moz.png"));

  const url =
    "https://example.com/browser/toolkit/components/pdfjs/test/file_pdfjs_test.pdf";
  await BrowserTestUtils.withNewTab(
    { gBrowser, url: "about:blank" },
    async browser => {
      await waitForPdfJSAllLayers(browser, url, [
        ["annotationEditorLayer", "annotationLayer", "textLayer", "canvasWrapper"],
        ["annotationEditorLayer", "textLayer", "canvasWrapper"],
      ]);

      await SpecialPowers.spawn(browser, [image], async bytes => {
        const { PDFViewerApplication, pdfjsLib } = content.wrappedJSObject;
        const { eventBus, pdfViewer } = PDFViewerApplication;
        const editing = new Promise(resolve => {
          eventBus.on("annotationeditormodechanged", resolve, { once: true });
        });
        pdfViewer.annotationEditorMode = Cu.cloneInto(
          { mode: pdfjsLib.AnnotationEditorType.STAMP },
          content
        );
        await editing;
        const layer =
          pdfViewer.getPageView(0).annotationEditorLayer.annotationEditorLayer;
        const bitmapFile = new content.File([bytes], "moz.png", {
          type: "image/png",
        });
        layer.addNewEditor(
          Cu.cloneInto({ bitmapFile }, content, { wrapReflectors: true })
        );
      });
      await waitForSelector(browser, "#newAltTextDialog[open]");
      const description = "A manually described test image.";
      await SpecialPowers.spawn(browser, [description], text => {
        const dialog = content.document.getElementById("newAltTextDialog");
        Assert.ok(!dialog.querySelector("#newAltTextCreateAutomaticallyButton"));
        dialog.querySelector("textarea").value = text;
      });
      await click(browser, "#newAltTextSave");

      const savedDescription = await SpecialPowers.spawn(
        browser,
        [description],
        async expected => {
          const { PDFViewerApplication, pdfjsLib } = content.wrappedJSObject;
          const data = await PDFViewerApplication.pdfDocument.saveDocument();
          const reopened = pdfjsLib.getDocument(Cu.cloneInto({ data }, content));
          try {
            const document = Cu.waiveXrays(await reopened.promise);
            const page = Cu.waiveXrays(await document.getPage(1));
            const tree = Cu.waiveXrays(await page.getStructTree());
            function findAltText(node) {
              if (node?.alt === expected) {
                return node.alt;
              }
              for (const child of node?.children ?? []) {
                const answer = findAltText(child);
                if (answer) {
                  return answer;
                }
              }
              return null;
            }
            return findAltText(tree);
          } finally {
            await reopened.destroy();
          }
        }
      );
      Assert.equal(
        savedDescription,
        description,
        "Saved alt text survives reopening"
      );
      await waitForPdfJSClose(browser);
    }
  );
});
