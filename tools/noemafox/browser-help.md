# NoemaFox browser help

## New Tab widgets

Open a new tab and choose **Customize** to show or hide the available widgets. The menu on an individual widget lets you resize or move it where the layout supports it. The weather widget lets you select a location and temperature units. Lists, the focus timer, and clocks keep their settings in your local profile.

## Debugging

Open `about:debugging` and select **This NoemaFox** to inspect local extensions and service workers. Select **Setup** to connect to a browser that supports the same debugging protocol.

### USB debugging

Enable USB debugging on your Android device and its browser, then connect it with a USB data cable. In the NoemaFox setup page, enable USB devices and accept prompts on your device. If the device is missing, use **Refresh devices** after unlocking the device and checking the USB connection.

### Network debugging

Start a debugging server on a browser you control. In the NoemaFox setup page, add the server's hostname and port under **Network Location**. Connect to the listed runtime and approve the connection on the device if prompted.

### Debugging compatibility

If the connected browser is newer than your local build, update NoemaFox. If the connected browser is older than the minimum supported version, update that browser and reconnect. Very old Android releases use an incompatible debugging protocol.

### Debugging service workers

Service workers can be unavailable when the target browser uses permanent private browsing or when service workers are disabled. Check the target's settings and use a normal browsing window for this test.

## Privacy Protections

Open **Privacy Protections** from the application menu to see what NoemaFox blocked. To review or change the protections themselves, open **Settings → Privacy & Security → Enhanced Tracking Protection**. If a site stops working, use the shield next to the address bar to review its protections and choose whether to make an exception for that site.

## Social media trackers

Other websites can embed social media widgets that contact the social network when you load the page. NoemaFox can block known trackers associated with those widgets.

## Cross-site cookies

A site can load content from another site that stores its own cookies. When the same provider appears on many sites, it can use those cookies to link your visits. NoemaFox can block known tracking cookies and isolate other cross-site cookies to the site you’re visiting.

## Tracking content

Scripts, pixels, and embedded content can collect information about visits across multiple sites. NoemaFox can block content from known trackers. The protection level and site exceptions determine which content is blocked.

## Fingerprinters

Fingerprinting combines details about your browser and device to recognize it across sites. NoemaFox can block requests to known fingerprinting services.

## Cryptominers

Some scripts use your device’s processing power to mine cryptocurrency. NoemaFox can block known cryptomining scripts. Blocking them can reduce unnecessary processor and battery use.

## Cookie Banner Blocker

When enabled in **Settings → Privacy & Security**, the Cookie Banner Blocker attempts to reject optional cookies on supported sites in private windows. You may still see a banner when NoemaFox can’t handle the site’s consent prompt.

## Local network permissions

Some websites need to reach a printer, media device, or another service on your network. Others may request access to software running on this computer. Allow a request when you trust the site and expect that connection. You can review device permissions under **Settings → Privacy & Security → Permissions → Local Network Devices**.

## Location permissions

NoemaFox asks for permission before sharing your location with a website. Choose **Allow** when you want the site to use your location or **Block** to deny the request. Review saved choices under **Settings → Privacy & Security → Permissions → Location**.

## Virtual reality permissions

A website can ask to start an immersive experience on a connected headset. NoemaFox asks for permission before the website can use the device. Review saved choices under **Settings → Privacy & Security → Permissions → Virtual reality**.

## Saved password alerts

NoemaFox can alert you when a saved login may have been exposed in a known breach or when it reuses a password associated with an exposed login. Visit the affected site directly and change the password to a new, unique one. Update the saved login in NoemaFox when prompted. If you used the same password elsewhere, change those passwords too.

## PDF image descriptions

Alternative text describes an image to someone who cannot see it. When adding an image in the PDF viewer, open its alternative text editor and enter a concise description. Mark an image as decorative when it carries no information the reader needs.

## PDF comments

Use the PDF viewer’s comment controls to attach a note to a supported annotation. Save or download the edited PDF to keep the changes.

## Default browser on Windows

In NoemaFox, open **Settings → General** and choose **Make Default**. If Windows opens **Default apps**, select **NoemaFox** and choose **Set default**. Windows also lets you choose NoemaFox for individual file or link types.

## Refresh a profile

Open **Help → More Troubleshooting Information** and choose **Refresh NoemaFox** to repair a profile. Refresh creates a new profile, brings over essential data such as bookmarks and saved logins, and resets extensions and custom settings. Review the confirmation dialog before continuing.

## Clear browsing data

Press **Ctrl+Shift+Delete** to open the clear browsing data dialog. Choose a time range and select the items to clear before confirming. Clearing cookies can sign you out of websites.

## Check for updates

On Windows, open **Help → About NoemaFox** to check for updates. Restart NoemaFox if the update asks you to. If the browser cannot install the update, download the Windows installer from the [NoemaFox releases](https://github.com/markaperkins/NoemaFox/releases).

On Noema and Ubuntu, update NoemaFox through the system software updater. The signed NoemaFox APT archive supplies the update alongside the other system packages.

## Move to a new device

On your old device, find **Backup** in NoemaFox Settings, turn it on, and choose **Backup now**. Enable encryption if you want the backup to include saved passwords or payment methods. Store the encryption password somewhere you can access from the new device.

Copy the backup file to the new device. In NoemaFox Settings, find **Backup**, choose **Restore your data**, then select the file. Enter the encryption password if prompted. Review the profile options, then choose **Restore and restart**.

## Unsafe website warnings

NoemaFox can warn you before opening a site reported for phishing, malware, or unwanted software. Use **Go back** to leave the site. The details section explains why the page was blocked and may let you report an incorrect detection to the provider.

## Links blocked from add-ons

NoemaFox can block a site an extension tried to open when the destination is listed as unsafe. Use **Go back**, then open **Add-ons and themes → Extensions** to check which extensions you have installed. Disable or remove any extension you no longer trust.

## Picture-in-Picture

Picture-in-Picture opens a playing video in a separate window. Some sites recommend keeping the video in the original tab because captions, controls, or other features may depend on the page. You can return the video to its tab from the floating window.

## Media playback on Windows

Some video and protected media require Windows Media Foundation. If you use a Windows N edition, look for the Media Feature Pack under **Settings → Optional features**. Restart Windows after adding it, then reopen the media in NoemaFox. [Microsoft installation instructions](https://support.microsoft.com/en-us/windows/experience/platform-variants/media-feature-pack-for-windows-n)

## Audio playback on Linux

Check that the intended output is selected in your system sound settings. On systems that use PulseAudio or PipeWire, check that your distribution’s audio service is running, then reopen NoemaFox.
