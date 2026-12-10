---
layout: post
title: December 2026 Status Update
date: 2026-12-10 19:00:00 +0100
---

<!-- markdownlint-disable-file line-length -->

### One Year of Status Updates <!-- markdownlint-disable-line heading-increment -->

Almost exactly a year ago, I published the [very first post](/#blog/looking-back-at-2025){:target="_blank"} here on the ControllerBuddy blog.
Looking back, I am glad to say I actually stuck to my resolution of writing regular updates throughout 2026.
Now, with the holiday season around the corner and the year drawing to a close, it is time for one last status update before 2027.

### Dynamic Shortcut Suppression on KDE

KDE Plasma ships with a large set of default global keyboard shortcuts.
While convenient on the desktop, several of them collide with key combinations used inside simulators such as [DCS World](https://www.digitalcombatsimulator.com/){:target="_blank"}.

Previously, getting those inputs through to a sim meant manually disabling the conflicting KDE shortcuts beforehand.
To avoid that friction, ControllerBuddy now dynamically disables all KDE shortcuts via [D-Bus](https://en.wikipedia.org/wiki/D-Bus){:target="_blank"} (`org.kde.KGlobalAccel`) right before emitting a keystroke, then reenables them immediately afterward.

### Native Support for Wayland on Linux

Native [Wayland](https://wayland.freedesktop.org/){:target="_blank"} support is now in place on Linux, which requires running on [JetBrains Runtime (JBR)](https://github.com/JetBrains/JetBrainsRuntime){:target="_blank"}.
JetBrains is the leading contributor to Wayland support in the [JDK](https://en.wikipedia.org/wiki/Java_Development_Kit){:target="_blank"}.
At this point, JBR is also the only JDK distribution offering Wayland support.
Because stable JBR releases track JDK LTS versions, the current release is based on Java 25 - meaning the switch to JBR also meant stepping back from Java 27 to Java 25.
Fortunately, Java 26 and 27 brought only minor changes for what ControllerBuddy needs, so moving back was pretty painless.

A major piece of the work was getting the overlay and on-screen keyboard functioning under Wayland using the [`wlr layer shell`](https://wayland.app/protocols/wlr-layer-shell-unstable-v1){:target="_blank"} protocol.
Shortly after implementing this, [Discord](https://discord.com/){:target="_blank"} also added Wayland support using the same `wlr layer shell` approach for their overlay, which felt like a solid vote of confidence in the design choice.

Currently, the usage of Wayland must be enabled explicitely via the *Global Settings* tab.
If the compositor does not support `wlr layer shell` - [looking at you GNOME](https://www.reddit.com/r/linux_gaming/s/eECpbug73e) -  an automatic fallback to X11/XWayland will be performed.

### Raw Input Values for Cursor Actions

Building on the raw input value support introduced for axis actions in version 1.10 (covered in more detail in the [previous post](/#blog/status-update-october-2026){:target="_blank"}), version 1.11 extends raw input values to cursor actions as well.

This makes it possible to bypass *Circle to Square Mapping* for cursor actions too, giving you more direct control over how stick movement translates to cursor output.

### New Block Cursor Action

To explain why this action exists, it helps to look at how look controls play out in practice.
During a recent dogfight session in [IL-2 Korea](https://il2-korea.com){:target="_blank"}, I had an epiphany about how to make resetting the view more convenient:

- Resetting the view normally requires taking your thumb off the right stick, which you need for pitch and roll - not ideal in a turn fight.
- You are often already holding the right bumper to look around and keep track of an opponent.
- Binding the left bumper to the same reset view actions as the X button lets you recenter the view without giving up right-stick control.

That makes recentering much more convenient, with one catch: if the left stick is not completely centered when you press the left bumper, the view centers for a moment and then immediately drifts off again.
In the middle of a fight, hitting dead center every time is easier said than done.

When a camera uses axis actions, there is already a way around this: a reset axis action that, while continuously fired, holds the view centered.
For sims that rely on mouse movement for camera control, there was no equivalent - until version 1.12 introduced the *Block Cursor* action.

*Block Cursor* does one straightforward thing: while it is being fired, it blocks all cursor inputs emitted by ControllerBuddy.
It is definitely a specialized action for a very specific problem, but within the existing architecture it turned out to be the most straightforward solution.

### Hundreds of Smaller Optimizations and Fixes

In addition to adding new features, I conducted an in-depth, AI-assisted audit of the entire codebase to identify subtle bugs and inconsistencies that rarely manifest during regular usage.
This process yielded about 300 smaller fixes and optimizations, particularly in the less frequently used code paths of the application, such as Client-Server mode.
Although AI made it possible to hunt down issues on that scale in the first place, every single change still underwent hands-on review and testing.

### New and Updated Profiles

All existing profiles have been updated to use raw axis values for virtual joystick look axis bindings, which improves view control whenever *Circle to Square Mapping* is enabled (see the previous post for details).
In addition, reset view bindings have been added to the left shoulder button in look mode across profiles to support the workflow described above.

On the simulator side, the release of [Falcon BMS](https://www.falcon-bms.com/){:target="_blank"} 4.38.2 introduced major changes to configuration file formats, requiring an extensive overhaul of the configuration script.

Last but not least, [Aerges](https://aergesengineering.com/){:target="_blank"} released the [DCS: F-104 module](https://www.digitalcombatsimulator.com/en/shop/modules/f-104/){:target="_blank"} on December 9 - having admired the Starfighter since early childhood, I put together a matching ControllerBuddy profile that same evening.

### Thank You and Happy Holidays

That covers the major changes from the past couple of months.
Thank you to everyone using ControllerBuddy, reporting issues, and sharing feedback along the way.
I wish you all a happy holiday season, a great start to 2027, and health and happiness in the new year!
