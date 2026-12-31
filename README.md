# Echoes of History

> *„What happened last… and what is happening now.“*

A cinematic **storytelling and atmosphere** module for [Foundry VTT](https://foundryvtt.com/) (v13+).

Designed to bridge the distance in remote play with pure immersion, whether through atmospheric recaps, high-impact "Visions", or the new interactive **Theatre of Mimes**.

------
## 🕊️ Transparency & Integrity
Noble be man, helpful and good.

This module is a product of modern engineering and radical honesty. As a backend developer, my strength lies in the logic, the architecture, and the "gears" behind the curtain. However, to bring the visual magic of this module to life, I collaborated with AI (Gemini & Claude) to polish the CSS and other UI elements.

Why is this not on the official Marketplace?
In March 2026, Foundry VTT introduced strict guidelines regarding AI-assisted development for official listings. Rather than obscuring the collaborative nature of this project to fit those rules, I have chosen transparency over visibility.

Every line of code has been reviewed, understood, and refined by me to ensure it meets the highest standards of stability and immersion. This module exists outside the official directory because its creator values integrity more than a marketplace badge.

## 🌟 Features

### 🎬 Cinematic Recap

- **Fullscreen overlay slideshow** with smooth transitions.
- **Multiple slides** parsed from a single text block.
- **Loop mode** — slides cycle endlessly until dismissed.

Start the prepared slideshow using the API. 

### 🌌 Cinematic Visions

- **Dedicated Sidebar Tab:** Manage your cinematic assets (images) with ease.
- **Deep Folder Structure:** Organize chapters or locations with nested folders.
- **Videos:** MP4 and WebM work like images; choose loop and sound per video. The volume follows each player's "Environment" slider.
- **Drop files (with [Picture Drop](https://github.com/JezhikLaas/picture-drop) 0.4.0+):** drag an image or video from your computer onto a folder or the sidebar; the vision is created and opens for editing.
- **Persistence (F5-Safe):** Visions automatically restore after a refresh.
- **Event-Driven Macros:** Trigger custom logic on Fade-In and Fade-Out.

### 🎭 The Theatre

Bring your NPCs and heroes to the spotlight with a dedicated ensemble overlay.

- **Ensemble Display:** Show up to 10 "Mimes" simultaneously over any Vision or Map.
- **Dynamic Spotlight:** Focus on the active speaker with a "noble" glow and scaling effect.
- **Visibility Toggle:** Prepare actors in the background and reveal them only when the drama peaks.
- **Drag & Drop Recruitment:** Effortlessly pull characters from the *World & Campaign Builder* directly onto the stage.
- **Persistence (F5-Safe):** The stage (ensemble, spotlight and visibility) is restored after a refresh until the GM closes it.
- **Director's Desk:** A dedicated control panel in your sidebar to manage the show and close the curtain.
- **Open Stage:** Quickly send a Mime to the stage via the Token HUD. Perfect for when the dying boss needs those crucial last words...

------

## 🧪 Automation & Macros

The heart of the system is the **Automation Hook**. Every Vision and Mime can trigger actions at specific points: **On Enter** and **On Exit**.

### The "Scope" Variable

When a macro is triggered, it receives a `scope` object containing context-aware data:

| **Variable**    | **Description**                               | **Macro type**     | **Object type** |
|-----------------|-----------------------------------------------|--------------------|-----------------|
| `scope.name`    | The name of the current Vision or Mime.       | Inline / Reference | Mime / Vision |
| `scope.fadeIn`  | The configured fade-in duration (in ms).      | Inline / Reference | Vision |
| `scope.fadeOut` | The configured fade-out duration (in ms).     | Inline / Reference | Vision |
| `scope.anyKey`  | Custom parameters defined in the Edit Dialog. | Reference | Vision |

------

## 🛠 Usage

### 0. Prepare Folders
- **Create Folders:** You can create folders and subfolders to organize visions and mimes.
- **Delete Folders:** The content will be preserved and moved to the top level.

### 1. Managing the Theatre

Click the **Theatre Icon** in the sidebar.

- **Stage Mimes:** Click the "Mime" icon next to an entry to add them to the current ensemble.
- **Group mimes:** Move mimes into folders to form an ensemble by modifying their settings.
- **Start a performance** Click the theatre masks button to send an ensemble to the stage.
- **Spotlight:** Click a Mime's portrait on the stage to highlight them.
- **Visibility:** Toggle the "eye" icon to hide or reveal actors during a live scene. You can use this button to prevent a mime from being visible when the performance starts.  
- **Make room:** Everyone can drag the row of mimes to another place on their own screen. Double-click the grip above the row to reset it. The performance keeps running.
- **Curtain Call:** Use the *Close Stage* button in the sidebar footer to end the conversation for everyone.

### 2. Broadcasting

- **Visions:** Click a Vision in the sidebar to broadcast it. You may want to use the fade in macro to start an accompanying music track. The macro is only executed for the GM.
- **Closing:** GMs can click the background or the sidebar button to fade out the current vision and run the fade out macro. The macro is only executed for the GM.

### 3. Combining Visions & Mimes

You can run a performance on top of a vision - show your players the taverne they enter before they start a conversation with some locals over a few ales.

------
## ⚓️ Installation
Since Echoes of History is not listed on the official Foundry VTT web directory, you can install it manually using the Manifest URL. This ensures you always get the authentic, unfiltered version directly from the source.

Open the Foundry VTT Setup screen.

Navigate to the Add-on Modules tab.

Click the Install Module button at the bottom.

Paste the following URL into the Manifest URL field:
https://github.com/JezhikLaas/echoes-of-history/releases/latest/download/module.json

Click Install.
------
## 🏰 Foundry VTT Hosting

This module is made by the people behind Domla Foundry Hosting:
[managed Foundry VTT hosting from Germany](https://foundry.domla.de/en) for pen & paper groups.
No port forwarding, servers in Germany, support in English and German, and 14 days free to try.
All you need is your own Foundry VTT license. The module does not depend on our hosting.

Auf Deutsch: [Foundry VTT Hosting aus Deutschland](https://foundry.domla.de/)

------
*Remember!*

**Noble be man, helpful and good.**

Use this module to create moments your players will remember, no matter how many kilometers lie between your tables.