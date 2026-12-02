/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this file,
 * You can obtain one at http://mozilla.org/MPL/2.0/. */

import { render } from "@testing-library/react";
import { Logo } from "content-src/components/Logo/Logo";

describe("<Logo>", () => {
  it("renders the localized logo and wordmark", () => {
    const { container, getByRole } = render(<Logo />);
    const image = getByRole("img");
    expect(getByRole("heading", { level: 1 })).toContainElement(image);
    expect(image).toHaveAttribute("data-l10n-id", "newtab-logo-and-wordmark");
    expect(container.querySelector(".logo")).toBeInTheDocument();
    expect(container.querySelector(".wordmark")).toBeInTheDocument();
  });
});
