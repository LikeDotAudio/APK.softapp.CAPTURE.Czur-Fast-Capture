# Manual — CZUR Fast Capture

This manual uses ASD-STE100 Simplified Technical English.

## Purpose
You capture book and document pages with a CZUR scanner or a webcam. There are two programs: a web page and a Linux desktop program.

![Web capture point with no camera](../%F0%9F%93%B8Shots/web-capture.png)

*The web page before a camera is started. The status badge reads OFFLINE.*

## Before you start
* For the web page, use a current Chrome or Edge browser on `https` or `localhost`.
* For the desktop program, use Linux. Install `python3-opencv`, `python3-pil`, `python3-pil.imagetk`, `python3-img2pdf` and `v4l-utils`.
* For the desktop program, put your user in the `video` group.
* Connect the scanner with its USB cable.

## Start the web page
1. Open the Launch Pad and select **CZUR Fast Capture Point**.
2. Select the camera in the list at the top.
3. Select the resolution.
4. Select **Start Stream**.
5. Allow camera access when the browser asks.

## Start the desktop program
1. Open a terminal in this folder.
2. Run `./launch.sh`.

## Screen of the web page
The left area shows the live video and the crop box. The right column has **CAPTURE PAGE**, the image controls, **Rotate 90°** and **Reset Crop**. The lower area is the session gallery with the PDF buttons.

## Operate the web page
1. Put the page under the scanner.
2. Drag the crop corners to frame the page.
3. Adjust **Brightness** and **Contrast** until the text is sharp.
4. Press the Space key to capture. Do this for each page.
5. Delete a bad scan with the cross on its picture.
6. Select **ASSEMBLE PDF** or **PDF (<10MB)**.

**CAUTION:** The web session is in memory only. Make the PDF before you close the tab.

## Operate the desktop program
1. Drag the crop corners on the preview.
2. Adjust Brightness, Contrast, Sharpness and focus in the side panel.
3. Press the Space key or select **CAPTURE** for each page.
4. Select **ASSEMBLE PDF** or **ASSEMBLE SMALL PDF (<10MB)**.
5. To keep the files elsewhere, select **Set Base Directory** first.

Pages go to `Pictures/czur/<date>/` in your home folder, as JPEG files.

## Troubleshooting
| Problem | Cause | Action |
|---|---|---|
| Could not open CZUR Scanner | The wrong video device is chosen | Set `[Camera] DEVICE` in `config.ini` to the by-id path. |
| Black picture | The scanner lamps are off | Turn the lamps on, then move Brightness. |
| Device busy | Another program holds the camera | Close that program, then select Retry. |
| No camera in the web page | The page is on plain `http` | Open it on `https` or `localhost`. |
| Pages download one by one | The PDF library did not load from the network | Reconnect to the internet and assemble again. |
| A message about a missing Python module | A package is not installed | Follow the fix line that the program prints. |

## Limits
* The web page loads jsPDF 2.5.1 from cdnjs. It needs the internet for one PDF.
* The small PDF budget is for the desktop program. The web page only changes the image type.
* Neither program uses the bus.
