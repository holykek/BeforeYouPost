To show your custom icon in the extension:

1. Put your icon image in this folder and name it: icon128.png
   (PNG format, ideally 128x128 pixels or larger; Chrome will scale it.)

2. Open manifest.json (in the parent folder) and add this block
   after the content_scripts section (before the final closing }):

  "icons": {
    "16": "icons/icon128.png",
    "48": "icons/icon128.png",
    "128": "icons/icon128.png"
  }

3. Reload the extension: chrome://extensions -> Remove -> Load unpacked again.

Optional: For sharper toolbar icon, use tools/resize-icons.html to create
icon16.png and icon48.png, put them here, and use those paths in the manifest.
