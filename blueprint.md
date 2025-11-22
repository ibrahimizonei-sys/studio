# Project "Chronos-Blitz" Technical Specification: Blueprint
## UI/UX & Implementation Master Document

**Core Concept:** A hybrid Calendar/Task interface merging "Video Editor" timeline interactions with "Blitz.do" productivity workflows.

---
# Technical Implementation Specification: Chronos-Blitz UI

## 1. Global Architecture, Layout & Project Structure

### 1.1. System Core & Directory Structure
The application adheres to a **Feature-First Clean Architecture** combined with a shared **Core** layer. This structure is mandatory to maintain separation of concerns in a complex, offline-first environment using Riverpod.

**File System Hierarchy:**
```text
lib/
├── main.dart                # Entry point (ProviderScope initialization, Global Error Boundary)
├── core/
│   ├── theme/               # AppTheme, BlockColors Extension, Typography
│   ├── database/            # Isar Schema Definitions, Migrations, HLC logic
│   ├── router/              # GoRouter Configuration (Deep Linking logic)
│   ├── services/            # LocalNotificationService, BackgroundWorker, FileIO
│   └── utils/               # DateHelpers, HapticFeedbackWrapper, Constants
├── features/
│   ├── timeline/            # (Zone B - The Temporal Stream)
│   │   ├── data/            # TimeBlock Repository, Collision Logic
│   │   ├── logic/           # TimelineController (Riverpod StateNotifier)
│   │   └── presentation/    # TimelineWidget, BlockTile, GhostTile, TimeRuler
│   ├── tasks/               # (Zone C - The Blitz Deck)
│   │   ├── data/            # Task Repository, Filter Query Builders
│   │   ├── logic/           # TaskListProvider, ScopeManager, FilterController
│   │   └── presentation/    # TaskDeck, TaskCard, FilterBar, OmniFilterModal
│   ├── calendar/            # (Macro Views - Month/Year)
│   │   ├── logic/           # VirtualizedCalendarController
│   │   └── presentation/    # MonthlyGrid, YearlyQuarterView, WeekCapsule
│   ├── creation/            # (Editor Modals & Sheets)
│   │   ├── logic/           # DraftController (Ephemeral State for edits)
│   │   └── presentation/    # TaskEditor, BlockEditor, DualModeColorPicker
│   └── settings/            # (Zone D - Configuration)
│       ├── data/            # BackupService, PreferencesRepo
│       └── presentation/    # SettingsScreen, BackupDialog
└── shared/                  # Reusable Atoms (ChronosCard, BlitzChip, WheelPicker)
```

### 1.2. Theming & Design System Registry
The application must utilize `ThemeData` and `ColorScheme` exclusively. **Hardcoded Hex values are strictly prohibited.**

*   **Palette Mapping:**
    *   **Backgrounds:** Map to `colorScheme.surface` (Light/Dark variants).
    *   **Text:** Map to `colorScheme.onSurface` and `onSurfaceVariant`.
    *   **Active Elements:** Map to `colorScheme.primary` and `primaryContainer`.
*   **Semantic Block Theme Extension:**
    Flutter's default scheme is insufficient for the semantic timeline blocks. A strict `ThemeExtension` class is required to handle block colors while ensuring accessibility.
    ```dart
    @immutable
    class BlockColors extends ThemeExtension<BlockColors> {
      final Color deepWork;  // Teal
      final Color meeting;   // Blue
      final Color admin;     // Grey
      final Color urgent;    // Red
      final Color creative;  // Orange
      // ... implementation with lerp()
    }
    ```
*   **Typography:** Use `TextTheme` with the **Manrope** font family.
    *   *Display:* `DisplaySmall` (Year Headers).
    *   *Headlines:* `HeadlineMedium` (Zone A Date), `HeadlineSmall` (Dialog Titles).
    *   *Body:* `BodyLarge` (Task Titles), `BodyMedium` (Subtasks/Notes).
    *   *Labels:* `LabelSmall` (Capsule Text, Metadata).
## 10. Design System Registry

To strictly adhere to the **Material You** mandate without hardcoded values, the following widget dictionary must be implemented.

### 10.1. Typography (The "Manrope" Stack)
*   **Display:** `DisplaySmall` (Year Headers).
*   **Headlines:** `HeadlineMedium` (Zone A Date), `HeadlineSmall` (Dialog Titles).
*   **Body:** `BodyLarge` (Task Titles), `BodyMedium` (Subtasks/Notes).
*   **Labels:** `LabelSmall` (Capsule Text, Metadata).

### 10.2. Semantic Block Theme Extension
Flutter's default `ColorScheme` is insufficient for the semantic timeline blocks. A strict `ThemeExtension` class is required.

```dart
@immutable
class BlockColors extends ThemeExtension<BlockColors> {
  final Color deepWork;  // Teal
  final Color meeting;   // Blue
  final Color admin;     // Grey
  final Color urgent;    // Red
  final Color creative;  // Orange
  // ... implementation with lerp()
}
```

### 10.3. Reusable Components (Molecules)
1.  **`ChronosCard`:** A wrapper around `Card` with normalized elevation (0 on surface, 2 on drag) and rounded corners (`r16`). Used for Tasks and Settings.
2.  **`BlitzChip`:** A specialized `FilterChip` with no border in default state, colored background in selected state, and haptic feedback on press.
3.  **`GhostTile`:** A `CustomPaint` widget rendering a diagonal hatched pattern (`path.moveTo...`) used for empty timeline slots.
4.  **`WheelPickerOverlay`:** A standardized modal containing `CupertinoDatePicker` styled with the current App Theme (Dark/Light aware), used for all time inputs.

### 1.3. Viewport Partitioning & Root Layout


### 1.0. Viewport Partitioning
The application utilizes a vertically stacked, three-zone layout designed for single-handed mobile use.
1.  **Zone A: Navigation & Context (Fixed Top)**
    *   **Components:** Smart Header + Weekly Strip.
    *   **Height:** ~15-18% of viewport.
2.  **Zone B: The Temporal Stream (Collapsible Middle)**
    *   **Components:** Horizontally scrolling Hourly Timeline.
    *   **Height:** ~30-35% (Collapses when Task Deck expands).
3.  **Zone C: The Task Deck (Expandable Bottom)**
    *   **Components:** Task List, Control Bar (Footer).
    *   **Height:** ~50% (Expands to 100% in Day/Week scopes).
pands to 100% in Day/Week scopes).

The screen layout is dynamic, comprised of three interactive zones. Zone B and A collapse/expand based on the depth of navigation in Zone C.

### 1.1. Theming System
The application must utilize `ThemeData` and `ColorScheme` exclusively. **Hardcoded Hex values are strictly prohibited.**
*   **Palette Mapping:**
    *   **Backgrounds:** Map to `colorScheme.surface` (Light/Dark variants).
    *   **Text:** Map to `colorScheme.onSurface` and `onSurfaceVariant`.
    *   **Active Elements:** Map to `colorScheme.primary` and `primaryContainer`.
    *   **Blocks (Teal/Orange/Red/others):** Define a custom `ThemeExtension<BlockColors>` class to handle the semantic block colors (e.g., `marketingBlock`, `designBlock`, `urgentBlock`) ensuring contrast ratios remain accessible in both Light and Dark modes.
*   **Typography:** Use `TextTheme` with a custom font family (e.g., Manrope).

### 1.2. Root Layout Structure
The root widget is a `Scaffold` containing a `Stack`.
*   **Layer 1 (Background):** A `Container` with a linear gradient `BoxDecoration` (`surface` ↄ1�7 `surfaceContainer`).
*   **Layer 2 (Zones A & B):** A `Column` containing the **Header** and **Timeline**. This column is wrapped in a `AnimatedContainer` or controlled by a `LayoutBuilder` to handle the height reduction when Zone C expands.
*   **Layer 3 (Zone C - Overlay):** A `NotificationListener<DraggableScrollableNotification>` wrapping a **Custom Draggable Sheet** mechanism.

---

## 2. Zone A: Navigation & Context (Fixed Top)

### 2.1. The Smart Header
*   **Visual Layout:** Two vertically stacked text lines.
*   **Widget:** `Padding` wrapping a `Column`.
*   **Top Row:** `Row` containing a Hamburger Menu (`IconButton`), the Title Column, and a spacer.
*   **Text Logic:**
    *   **Line 1 (Primary):** `W35 | Thursday` week number and day name (Bold, Large). `Text` widget using `headlineSmall`.
    *   **Line 2 (Secondary):** `Q3 Oct 2025` q number month abbreviation year (Regular, Small, Muted). `InkWell` wrapping `Text` (`labelMedium`, `onSurfaceVariant`).
*   **Interaction Logic:**
    *   **Default State (Scope 0 - Block/Day):** Displays `Q3 Oct 2025`.
        *   *Swipe Line 2:* Detect `HorizontalDragGestureRecognizer`. updates `State<CurrentDate>` to jump to Next/Previous Quarter start.
    *   **Escalated State (Scope 1 - Week/Month):** Displays `ↄ1�7 Back to Day View`.
        *   *Tap Line 2:* De-escalates the Scope (e.g., Returns Zone C to standard height, unhides Zone B) by triggering `ScrollController.animateTo` on Zone C.
    *   **Tap Line 1 (Any State):** Transitions global view to **Yearly View** via `Navigator.pushNamed('/yearView')`.

### 2.2. The Weekly Strip (Day Selector)
*   **Position:** Fixed above Zone B.
*   **Widget:** `PageView.builder` with `controller: PageController(viewportFraction: 1/7)`.
*   **Physics:** `PageScrollPhysics()` ensures distinct snapping to days. `scroll-snap-type: x mandatory`.
*   **Snap Interval:** Snaps by **7 days** (1 week) at a time.
*   **Item Builder:** Returns a `DayColumnWidget`.
*   **Visuals:** Row of 7 days. `AnimatedContainer` for the pill shape. If `isSelected == true`, background changes to `primary`, text to `onPrimary`.
*   **Configurable Start:** The first column is determined by the `first_day_of_week` setting (Default: Saturday).
*   **Logic:**
    *   On page change: Update global `SelectedDate` provider.
    *   **Selection:** Tapping a day updates the global `CurrentDate` state and refreshes Zone B (Timeline) and Zone C (Deck).
    *   Trigger `setState` for Zone B (Timeline) and Zone C (Task List).

---

## 3. Zone B: The Temporal Stream (Timeline)

The Timeline implementation requires precise pixel manipulation and layer stacking.

### 3.1. Horizontal Scroll & Grid
*   **Container:** `SingleChildScrollView` (Axis.horizontal) wrapped in a `NotificationListener` to sync scroll positions if multiple days are viewed (future proofing).
*   **Sizing:** Height is dynamic (~35vh default). Width is `24 * hourWidth`. Visible window: 8 hours.
*   **Background Layer:** A `Row` generating 24 `HourMarkerWidget`s. Each contains the time text and a `VerticalDivider`. Vertical lines marking hours (08:00, 09:00).

### 3.2. Block Visuals & Interaction (`TimeBlockTile`)
*   **Widget:** This is a `Positioned` widget placed within a `Stack` (on top of the Background Layer inside the ScrollView).
*   **Coordinate System:**
    *   `Left` = `(time.hour * 60 + time.minute) * pixelPerMinute`.
    *   `Width` = `durationInMinutes * pixelPerMinute`.
*   **Visual Composition:**
    *   **Container:** Rounded corners (`Radius.circular(12)`), Gradient Background + Shadow.
    *   **Content:** Title (`Text`, bold), Subtitle (`Text`, opacity 0.8).
    *   **The Duration Shade:**
        *   **Widget:** `Align(alignment: Alignment.centerRight)`.
        *   **Child:** A `Container` occupying the rightmost 25% of the block width (or fixed width based on text).
        *   **Decoration:** `BoxDecoration` with a darker shade of the block's base color (e.g., `Colors.black.withOpacity(0.1)` blended using `BlendMode.srcOver`), `BorderRadius.horizontal(right: Radius.circular(12))`.
        *   **Text:** A vertically centered `Text` widget displaying the calculated duration (e.g., "2h", "45m"). The text runs vertically (`RotatedBox` `quarterTurns: 1`) if the block is short, or normally if wide.
*   **Ghost Blocks (Empty States):**
    *   **Logic:** A helper function `calculateGaps(List<Block>)` returns a list of `TimeRange` objects representing empty space.
    *   Any time *not* occupied by a "Scheduled Block" is a "Ghost Block". Adjacent empty spaces merge visually into a single continuous Ghost Block.
    *   **Zero-State:** If the day has no tasks, Zone B displays one continuous Ghost Block spanning 00:00 1�723:59.
    *   **Widget:** `Positioned` wrapping an `InkWell` with a custom pattern painter (`CustomPaint` drawing diagonal hatching).
*   **Interaction Logic:**
    *   **Tap (Scheduled Block):**
        1.  Sets `selectedBlockId`.
        2.  **Zone C Response:** Task Deck filters to show *only* tasks linked to this block.
        3.  **Edit Mode:** Reveals Left/Right drag handles (thick vertical bars) on the block edges.
    *   **Tap (Ghost Block):**
        1.  Highlights the empty duration  (e.g., "14:00 - 16:00").
        2.  **Action:** A floating **Plus (+)** icon appears centered over the Ghost Block (`ScaleTransition` overlay button).
        3.  **Button Action:** Opens `ModalBottomSheet` (Block Creator) passing the Ghost Block's `start` and `end` time as arguments.
    *   **Long Press (Scheduled Block - Edit Mode):**
        1.  Enters **Edit Mode** (Scale animation up to 1.05x, elevation increase).
        2.  Detaches block (elevation increase) allowing horizontal drag to re-slot (change start time).
        3.  Shows floating **Edit Pencil** icon that moves to the block edit view.
    *   **Long Press (Ghost Block):** Selects the entire ghost block and dhow olus icon that moves to create block screen whith already fetched data from the ghost block .
#### A. Scheduled Blocks (Existing)
*   **Widget:** `Positioned` wrapping a `GestureDetector`.
*   **Visuals:** `Container` with `BoxDecoration` (Gradient + Shadow).
*   **Interaction (Tap):**
    *   Update `SelectedBlockID`.
    *   Trigger Zone C filter logic.
    *   **Edit Mode:** Display "Drag Handles" (positioned `Container`s on Left/Right edges of the block).
*   **Interaction (Drag Handle):**
    *   Use `GestureDetector(onHorizontalDragUpdate)`.
    *   **Math:** Calculate new duration based on delta. Round to nearest 15px (15 minutes).
    *   **Collision Detection:** Before `setState`, check `if (newEnd > nextBlock.start)`. If true, clamp value and trigger `HapticFeedback.heavy()`.
    * if any change made the Floating Commit Dock  full edit screen appears 
#### B. Ghost Blocks (Empty States)
*   **Logic:** A helper function `calculateGaps(List<Block>)` returns a list of `TimeRange` objects representing empty space.
*   **Widget:** `Positioned` wrapping an `InkWell` with a custom pattern painter (`CustomPaint` drawing diagonal hatching).
*   **Interaction:**
    *   **Tap:** Display a centered `ScaleTransition` overlay button (FAB style "+").
    *   **Button Action:** Open `ModalBottomSheet` (Block Creator) passing the Ghost Block's `start` and `end` time as arguments.

### 3.3. Resizing & Collision Physics
*   **Drag Handle (Duration):**
    *   Use `GestureDetector(onHorizontalDragUpdate)`.
    *   **Math:** Calculate new duration based on delta. Round to nearest 15px (15 minutes).
    *   Expands/Contracts the visual block.
*   **Collision Logic:**
    *   During drag updates, calculate `proposedEndTime`.
    *   Query `timelineProvider` for the *next* block's `startTime`.
    *   **Clamp Function:** `final effectiveEnd = min(proposedEndTime, nextBlockStartTime - bufferMinutes)`.
    *   **Constraint:** Cannot drag *through* another existing block. If `proposedEndTime > nextBlockStartTime`, the handle stops. No Overlap Allowed.
    *   **Haptic Feedback:** Trigger `HapticFeedback.heavy()` when hitting the limit or if `proposedEndTime > nextBlockStartTime`.
    *   Pushing against another block: Visual conflict warning (red border) or auto-ripple shift.
3. Timeline Interaction Physics (Zone B)
3.1. Coordinate System & Rendering
The Timeline is a direct visualization of the TimeBlock query.


3.2. Manipulation & Collision Algorithms
All drag operations occur on a temporary "Draft Layer" overlaid on the persistence layer.

A. The Clamp Logic (Collision Prevention) When dragging block_A (start: t 
s
�6�7
 , end: t 
e
�6�7
 ):

Identify Neighbors: Query strictly for block_prev (end��t 
s
�6�7
 ) and block_next (start��t 
e
�6�7
 ).

Define Hard Bounds:

MinLimit=block_prev.end

MaxLimit=block_next.start

Apply Clamp:

NewStart=max(InputStart,MinLimit)

NewEnd=min(InputEnd,MaxLimit)

Haptics: Trigger HapticFeedback.heavy() if Input>Limit.


### 3.4. Floating Commit Dock apoears ehen editing time blocks 
*   **Widget:** `AnimatedPositioned` at `bottom: 16`.
*   **Visibility:** Only active when `isEditingBlock == true` (i.e., when a block or blocks has been modifie not just clicked ).
*   **Children:** of three `FloatingActionButton.small` ( Check, X , pencil ).
    *   **bigger top (accent color Tick Circle):** Commit Changes -> Toast "Saved".
    *   **smaller down to the tick ( X Circle):** Discard -> dosnt save the changes and render the current  state of.
    *    another smaller buttob wuth pencil that rduts the current selected time bkock on full block edut window 
    *   so the kogic is that when you edit blocks ehile in main screen changes dont save if the tick is not clicked and the tick and x dont apoaere if you didn't make changes 
    3.3. Commit Lifecycle
Dirty State: Modification of any block triggers LocalState.hasUnsavedChanges = true.

UI Feedback: Floating Dock appears (Save/Discard).

Save Action:

Validate Clamps (Double-check db state).

Write to Local DB (Isar).

Trigger HLC update.

Clear Draft Layer.

    
    
    


---





## 4. Zone C: The "Blitz" Task Deck

**Description:** A gesture-driven list combining the standard list view with "Scope Escalation" navigation.
### 3. Scope Escalation (Vertical Navigation)
Users navigate "Scopes" by pulling up from the bottom of the list.
1.  **Scope 0 (Block):** Only tasks linked to the selected Time Block.
2.  **Scope 1 (Day):** All tasks for the Active Day. (Hides Zone B).
3.  **Scope 2 (Week):** All tasks for the Active Week. (Hides Zone A Strip).
4.  **Scope 3 (Month):** Tasks for the Month. Header shows `W35 - W39` week number range .
5.  **Scope 4 (Quarter):** Tasks for the quarter range .Header shows `W35 - W48` week number range .
5.  **Scope 5 (Year):** Tasks for the Year.Header shows `2025`.the year number on the primary text 
6.  **Scope 6 (Archive):** Archived tasks.Header shows  back icon to the left ( clickable ) archive icon and "Archived" title as primary text and archived tasks number as secindrey text .

### 3.1. Scope Escalation (Vertical "Pull-Up" Navigation)
Instead of tabs, the user scrolls past the content limit to escalate scope.
1.  **Scope 0 (Active Block):** (Default if Block Selected). Shows linked tasks.
    *   *Action:* Pull Up at bottom of list.
    *   *Transition:* Reveal Day Scope.
2.  **Scope 1 (Day):** Shows all tasks for `ActiveDay`.
    *   *UI Change:* **Hides Zone B (Hourly Timeline)** to maximize list space.
    *   *Action:* Pull Up at bottom.
3.  **Scope 2 (Week):** Shows tasks for `ActiveWeek`.
    *   *UI Change:* **Hides Zone A (Day Strip)**. Header Line 1 changes to "W35".
    *   *Action:* Pull Up.
4.  **Scope 3 (Month):** Tasks for `ActiveMonth`. Header changes to Week Range.
    *   *Action:* Pull Up.
5.  **Scope 4 (Quarter) -> Scope 5 (Year) -> Scope 6 (Archive).**
    *   *Reverse:*  clickung secondary text on header de-escalates scope (Archive -> Year -> ... -> Day).

    in thr buttom of every tasks list theres summary text that give you the total nunber how many were completed and how many remaining aking wuth snall visula cricle that have the percentage 
    4.2. Advanced List Navigation & Grouping
To manage high-density task lists, the view implements a dual-navigation system.

A. The "Jump" Scrollbar (Section Indexer)
Widget: Custom DraggableScrollbar anchored to the right edge.

Behavior:

Linear Mode (Ungrouped): Thumb position maps linearly to list offset.

Grouped Mode (e.g., By Tag/Project): The scroll track renders "Ticks" representing group headers.

Interaction: Dragging the thumb snaps the list view to the specific Group Header (e.g., #DeepWork, #Admin, #Home).

Haptics: Light impact feedback when passing a group threshold.

B. The "Dive" Action (Scroll-to-Bottom)
Trigger: If scrollOffset < maxScrollExtent - 200px (User is far from bottom).

Visual: A semi-transparent FloatingActionButton.small (Arrow Down) appears floating above the footer.

Action:

Tap: Animates scroll to the bottom of the list (The Scope Escalation trigger zone).

Long Press: Immediately triggers Scope Escalation (e.g., Day -> Week) without scrolling.

4.3. Scope Summary Footer
Appended as the final Sliver in the Task List.

Visuals: Minimalist Row with a CircularProgressIndicator (mini).

Content:

Text: "12 Completed / 4 Remaining".

Percentage: "75%" inside the progress circle.

Context Awareness:

Block Scope: Summarizes only tasks in that block.

Day/Week Scope: Summarizes the entire period.

Archive Scope: Displays "Total Archived: 1,240".

### 3.2. The Control Bar (Bottom Dock)
Fixed at the bottom of Zone C.

### 3.3. Blitz List Interactions
*   **Swipe Right:** Complete Task (Green tick animation). ( Configurable om settings )
*   **Swipe Left:** Quick Schedule pop up ( Configurable om settings )
*   **Long Press:** start a multiselect and changes the buttom fotter buttons , to do multi efit 


### 3.4. The Bottom Control Bar (Unified Creation)
**Layout:**
*   **Row 1:** Horizontal Scrollable Dynamic Filter Chips (Contexts, Projects. Tags , these chips show thr active filters and theres chips ( no project no context no tags ,  ) there aleys viblvisivkvisibke , the active fikters will be added to this chips row if filter was not slected it will still avilabke ( nithilighted) it will be avilable for click for this seesstion but nit neccery the next sessions  theres a chip whuth a filter icon on the left most of the chips this one pop up a custum filters popup 
the custum filter pop up conatins custum made filyer that are made by the user , those when activated add a an active chip to the fikter row with the name of the custuom filter .
fikters are to edit the visible tasks on area C 

### 4.7. Filter Logic
    *   **Row 1 (Filter Bar):** `ListView.separated` (Horizontal). Chips for active filters (Contexts `@Work`, Projects `P:Marketing`, Tags `#Urgent`). "Clear All" chip. Selection toggles `FilterState`.
*   **Logic:** The `taskProvider` applies a composite filter pattern.
    *   `List<Task> filtered = allTasks.where((t) => activeContexts.contains(t.context) && activeTags.contains(t.tags)).toList()`.
*   **Visual Cue:** When filters are active, the "Filter" icon in the control bar glows or shows a badge count.



    *   **Row 2 (Action Dock):** `Container` with `Row`.
    *   *Left:* IconButton` (Inbox Shortcut for unscheduled/no-association tasks)..add inbox filter chip to the dynamic gikter row and deactivated all other fulter chips , when deactivated it return the state before clicking inbox whith all active filters as they were , to be deactivated you euther click the higlted inbox chip or inbox shortcut 
    *   **Left-Center (3 buttons Contexts/Projects/Tags).each one open dedcated popup , l it ket you add filter chips to audit the view wgen youre not on multiselect . nad let you edit the current exiting Contexts/Projects/Tags) or add new ones 
    *   **Center: Global Speed Dial FAB.**
    *   *Right center:*    Sort and group by Options icon that opens a popup to show sort and groip by options .
    *   *Right :IconButton` (More Options). (three dashes ). that open a pop up that give tyou a list of utms that inckude settins , archived (opens archived scope ),Search ,
    
    
    
    when youre in multi slect these buttons cahnge to behave didfrent bahvuro functions and i cons 
    when you are in multiselect mode for e tasks ( if you long pressed any task) the dynamic filter row dissappear , cayse you can't change the fikter while you select 
        *   *Left:* Star Shortcut. ut star all thr slected tasks 
   **Left-Center (3 buttons Contexts/Projects/Tags).each one open dedcated popup  , but when slecting one utem niw you add it as attrivutr to all slected tasks 
    *   **Center: Global Speed Dial + icon rotate to becime X icin this exit the multiselect mode .**
    *   *Right center:* Sordelte trask icon that dletes slected items after shoeing warnung popup 
    *   *Right :* More Options (three dots ) it shoe more options like archive and duplicate and moce to inbox and show notification and select all not slected and select between (skect between only apoaers when you slect tow tasks and ut select alk the tasks between these tow along with the already slected tow tasks )
    








### 4.1. Sheet Architecture
*   **Widget:** A Custom Scrollable Sheet (similar to `DraggableScrollableSheet` but requires custom physics for "Scope Escalation").
*   **Structure:**
    *   **Header:** `Container` (White/Dark Grey) with rounded top corners (`Radius.circular(32)`).
    *   **Content:** `CustomScrollView` with `SliverList`.

### 4.2. Scope Escalation (Scroll Physics)
*   **Physics:** Extend `BouncingScrollPhysics`.
*   **Logic:**
    *   Monitor `ScrollEndNotification`.
    *   `if (scrollOffset > maxScrollExtent + threshold)`: Trigger Scope +1 (Day -> Week -> Month).
    *   `if (scrollOffset < minScrollExtent - threshold)`: Trigger Scope -1.
*   **State Change:**
    *   **Scope 1 (Day):** Zone A visible, Zone B hidden (Height 0).
    *   **Scope 2 (Week):** Zone A hidden (Height 0), Zone B hidden.

### 4.3. Task List Items
*   **Widget:** `Dismissible` (background: accent color /Check, secondaryBackground: /Schedule) wrapping a `TaskCard`.
*   **TaskCard Layout:**
    *   `Row` [Checkbox, Column(Title, MetadataRow , attrbiutes like Contexts/Projects/ colorful Tags)), ].
    *   **MetadataRow:** A `Wrap` widget containing `Chip` widgets.

        *   Chips use `Container` with `color: colorScheme.tertiaryContainer` and `text: colorScheme.onTertiaryContainer`.
*   **Checkbox:** `AnimatedContainer` (Circle). Checked state fills with `BlockColor`, unchecked shows border `outline`.



## 4.7. The "Blitz" Logic Filter Engine
**Core Concept:** A visual custom filter builder allowing users to construct complex Boolean sentences (e.g., "Projects NOT A AND Tags B OR C").

### 4.7.1. Filter Builder UI
*   **Container:** Full-screen `ModalBottomSheet` or `Scaffold` page.
*   **Input Field:** "Custom Filter title" at top.
*   **Section 1: Entity Logic (Projects/Contexts/tags):**
    *   **Header:** "+ Add project" / "+ Add context"/ "+ Add Tags". 
    *   **Inclusion Toggle:** A text button **"NOT"** next to the item.
        *   *State Off:* Item is INCLUDED (White text).
        *   *State On:* Item is EXCLUDED (Blue/Primary background).
    *   **Logic Operator:** For Tags, a specialized toggle **"AND / OR"** determines if tasks must match *all* selected tags or *any*.
*   **Section 2: Temporal Slider:**
    *   **Widget:** `Slider` or `RangeSlider`.
    *   **Visual Feedback:** Text updates in real-time: "Today + 18 d" or "Any date".
    *   **Logic:** Filters tasks where `due_date <= now() + 18 days`.
*   **Section 3: State Modifiers:**
    *   **Checkbox:** "Include completed".
*   **Action:** Floating Action Button (Checkmark) to save the `FilterProfile`.



---

## 5. Global Speed Dial (FAB)

*   **Widget:** Custom `Stack` centered in the Control Bar.
*   **Main Button:** Large `Container` (Circle, Primary Color).
*   **Animation:** `AnimationController` driving `StaggeredAnimation`.
*   **Expansion:**
    *   On Tap: Main button rotates 45deg.
    *   Two Mini-FABs translate upwards (Spring curve).
        1.  ** (Task):** Launches `TaskCreationForm` (Modal).
        2.  ** (Block):** Launches `BlockCreationForm` (Modal).

---

## 6. Data & State Management Requirements
*   **Provider/Riverpod recommended.**
*   **Streams:**
    *   `Stream<List<Task>>`: Filtered by `ActiveScope` (Day/Week) and `ActiveBlockID`.
    *   `Stream<List<Block>>`: For the active day (Zone B).
*   **Controllers:**
    *   `ScrollController`: To sync scroll physics between Scope Escalation and layout animations.
    *   `AnimationController`: For the collapsing/expanding of Zone B.
    

## 4. Menus, Modals, and Popups


---

## 5. Visual Polish & Feedback

### 5.1. The "Shade" Implementation Detail
For the time block duration shade mentioned in the new requirements:
```dart
// Pseudocode for TimeBlock Widget structure
Stack(
  children: [
    // 1. Base Gradient Container
    Container(decoration: blockDecoration),
    
    // 2. Content (Title)
    Positioned(left: 12, top: 8, child: TitleWidget()),
    
    // 3. Duration Shade
    Positioned(
      right: 0,
      top: 0,
      bottom: 0,
      width: 40, // Or dynamic based on text width
      child: Container(
        decoration: BoxDecoration(
          color: Colors.black.withOpacity(0.1), // The Shade
          borderRadius: BorderRadius.horizontal(right: Radius.circular(12)),
        ),
        child: Center(
          child: RotatedBox(
            quarterTurns: isHeightSmall ? 0 : 1, 
            child: Text("2h", style: textStyle),
          ),
        ),
      ),
    ),
  ],
)
```

### 5.2. Animations
*   **Hero Animations:** Not suitable for complex lists. Use `OpenContainer` (animations package) when expanding a Task Card into the Task Detail view.
*   **List Reordering:** Use `AnimatedList` or `AutoAnimatedList` packages to handle the insertion/removal animations when dragging tasks between groups (The "Blitz" grouping nuance).
*   **Popup Scale:** Custom `Route` transitions for popups to make them spring out from the button that triggered them.

---




### 4.6. Drag-and-Drop with Data Mutation
Standard `ReorderableListView` is insufficient because dragging a task *between* groups must update the task's data.
*   **Pattern:** Use `LongPressDraggable<Task>` (Source) and `DragTarget<Task>` (Destination).
*   **The Draggable Task:**
    *   **Feedback Widget:** A semi-transparent, slightly larger version of the Task Card that follows the finger. Use `Material` with `elevation: 8`.
    *   **ChildWhenDragging:** A faint placeholder (`Opacity(0.3)`).
*   **The Drop Zones:**
    *   **Intra-Group Reordering:** If dragging within the same group, visually shift items using `ImplicitlyAnimatedList` logic.
    *   **Inter-Group Transfer (The Nuance):**
        *   Wrap each **Group Section** in a `DragTarget`.
        *   **OnWillAccept:** Highlight the group border (e.g., turn the "@Personal" header border Blue).
        *   **OnAccept:**
            1.  Trigger Haptic Feedback.
            2.  **Logic:** `taskController.updateTask(taskID, { context: targetGroupContextId })`.
            3.  The task animates out of the old group and into the new one.



---



## 7. Menus, Modals, and Popups


### 7.2. Context & Project Management (The Editors)
Triggered when the user wants to add/edit a Context or Project tag.
*   **Widget:** `showModalBottomSheet` with `isScrollControlled: true` (Full height capable).
*   **UI Components:**
    *   **Title Field:** `TextFormField` with auto-focus.
    *   **Color Picker:** A `Wrap` widget containing circular `InkWell` swatches. The selected swatch has a checkmark icon.
    *   **Icon Picker:** Grid of available `MaterialSymbols`.
    *   **Preview Card:** A live-updating visual of how the Context Chip/Header will look.
*   **Edit Logic:**
    *   **Save:** If ID exists, `update()`; else `create()`.
    *   **Delete:** Show confirmation. **Constraint:** "This Context has 5 active tasks. Move them to 'Inbox' or Delete all?"

### 7.3. The Settings Screen
Accessible from the Main Menu or User Avatar.
*   **Structure:** `Scaffold` with `ListView`.
## 7. Settings & Data Sovereignty Module

**Architectural Mandate:**
This screen manages global app behavior and local data persistence. It uses a standard `ListView` layout but interacts deeply with the native file system and notification channels.

### 7.1. Visual Hierarchy (Settings List)
*   **General Section:**
    *   **First day of week:** `DropdownButton` (Saturday/Sunday/Monday).
    *   **Export template:** Action to generate JSON/CSV.
    *   **Backup:** Opens the **Data Portability Modal**.
*   **Notifications Section:**
    *   **Sticky Notifications:** `SwitchListTile`. Controls a persistent foreground service notification.
    *   **Notification Sound:** Opens system sound picker. Default: "Bongo".
    *   **Full Screen Sound:** Distinct channel configuration. Default: "Forest Melody".
*   **Theme Section:**
    *   **System Theme:** `SwitchListTile`.
    *   **Light Theme:** `SwitchListTile` (Overrides system if "System Theme" is off).
    *   **Accent Color:** Displays current seed color circle. Tapping opens the **Dual-Mode Color Picker**.

### 7.2. Data Portability Modal (Backup/Restore)
l
*   **Trigger:** Settings -> Backup.
*   **UI Component:** `AlertDialog` or detached `ModalBottomSheet`.
*   **Content:**
    *   **Path Display:** Text widget showing exact directory: `/storage/emulated/0/WeeklyCal/backup.json`. Use `path_provider` to resolve external storage.
    *   **Action A (Create):** "Create backup" (Filled Button). Writes Isar DB snapshot to file.
    *   **Action B (Restore):** "Restore" (Outlined Button). Reads file and overwrites DB.
*   **Feedback:** Toast message ("Backup created successfully").
### 7.1. The Recurrence Dialog
*   **Header:** Title "Repeat". Toggle Switch (Top Right) to enable/disable.
*   **Body Content:**
    *   **Frequency Row:** "Every" [Input: `TextFormField` numeric] [Dropdown: `day`, `week`, `month`, `year`].
    *   **Modifier:** `CheckboxListTile` "Last day of month" (Only visible if 'month' selected).
    *   **Termination Logic (Radio Group):**
        1.  "Never"
        2.  "[Date]" (Date Picker trigger).
        3.  "After occurrences" (Input: Integer).
*   **Footer:** Natural language summary text (e.g., "11 November, 30 November...").

### 7.2. The Reminders Dialog
*   **Header:**Title "Reminders".
*   **List Architecture:**
    *   **Widget:** `ListView.builder`.
    *   **Row Item:**
        *   **Icon:** Calendar/Clock.
        *   **Text:** "Yesterday" / "09:00".
        *   **Action:** Trash icon to remove.
        *   **Toggle:** **"Full screen notification"**. This is a critical feature. If enabled, the notification channel must use `importance: max` and `fullScreenIntent: true`.
*   **Add Action:** Text Button "ADD MORE" (Red text) at bottom. Adds a default trigger (e.g., 10 mins before).


---

## 4. View Implementations

### 4.1. Monthly View
*   **Trigger:**
    *   Swiping DOWN on the Header when in Scope 2 (Week) or 3 (Month).
    *   Pull Down on the Week Number text.
*   **Layout:** Grid View.
    *   Header: **Visual Layout:** Two vertically stacked text lines.
*   **Line 1 (Primary):** `W35-39 | August ` week number range and month name (Bold, Large).
*   **Line 2 (Secondary):** `Q3 Oct 2025` q number month abbreviation year (Regular, Small, Muted).

**Interaction Logic:**
*   **Default State :** Displays `Q3 Oct 2025`. q nukber month abbreviation and year 
    *   *Swipe Line 2:* Jumps to Next/Previous Quarter start on the curent view .
*   **Escalated State (Scope 1 - Week/Month):** Displays `ↄ1�7 Back to Day View`.

*   **Tap Line 1 (Any State):** Transitions global view to **Yearly View**.


    *   Grid: Columns = Week Numbers (Left), Days (Right).
*   **Vertical Scroll:** Infinite scroll through Months.
*   **Gesture:** "Pull Down" on this screen transitions to **Yearly View**.

**Module:** `feature_calendar_month`

   * Architectural Overview
The **Monthly Temporal Grid** provides a familiar yet highly navigable mid-level view. It balances the high-level structure of the year with the granularity of weekly tasks.

**Core Logic:**
1.  **Y-Axis (Temporal Flow):** Infinite vertical scroll rendering months sequentially.
2.  **Grid System:** Fixed 8-column layout (Week # + 7 Days).
3.  **Navigation Overlay:** A dual-grid modal system for rapid "Teleportation" to any Month/Year combination.

---

## 2. UI Specification & Theming

### 2.1. Color Semantics
| Token | Reference (`Theme.of(context)`) | Application |
| :--- | :--- | :--- |
| **Canvas** | `colorScheme.background` | Main scrolling area background. |
| **Header Surface** | `colorScheme.surface` (with Blur) | Sticky top bar + Navigation Overlay. |
| **Text Primary** | `colorScheme.onBackground` | Current Month Title, Day Numbers. |
| **Text Muted** | `colorScheme.onSurfaceVariant` | Week Numbers, Previous/Next month dates (opacity 0.4). |
| **Accent** | `colorScheme.primary` | "Today" highlight, Floating Action Button. |
| **Indicator Dots** | Custom Palette | Task status indicators (Green=Done, Red=Overdue). |


---

## 3. Component: The Monthly Grid

### 3.1. Infinite Scroll Engine
*   **Widget:** `SliverList` with `SliverChildBuilderDelegate`.
*   **Logic:**
    *   Index 0 = Current Month.
    *   Index -ve = Past Months.
    *   Index +ve = Future Months.
*   **Month Block Structure:**
    1.  **Month Separator:** A visual break line + Label ("September") only if it's NOT the first visible item.
    2.  **Grid Layout:** `SliverGrid` (embedded) or custom `Column` of `Rows`.

### 3.2. The Day Cell
*   **State:**
    *   **Normal:** Text color Primary.
    *   **Muted:** (Dates from prev/next month filling the grid) Text color Muted.
    *   **Today:** Container Fill = `Accent`. Text = White. Label "Today" below number.
*   **Indicators:** Small `Container` circles (4x4dp) below the date, representing task density or status.

---

## 4. Component: The Navigation Overlay (Teleporter)

This is the critical interaction pattern described in the requirements.

### 4.1. Activation
*   **Trigger:** Tap on the Header Title ("Week range Year ").
*   **Transition:**
    *   Scrim (Dark Overlay) fades in over the `Main` content.
    *   **Dual-Grid Panel** slides down from the top (approx 30% height).

### 4.2. Layout (The Dual-Grid)
The panel is a `Row` split into two distinct interactive zones.

#### Zone A: The Year Scroller (Left, 25% Width)
*   **Widget:** `ListWheelScrollView` or vertically scrollable `ListView`.
*   **Content:** 5 rows visible. Dynamic range (e.g., 2020 1�72030).
*   **State:** `selectedYear` is highlighted (Bold, Accent Color).
*   **Interaction:**
    *   **Tap:** Updates `selectedYear`.
    *   **Effect:** Does NOT close the modal. Updates the visual state of the Month Grid if necessary.

#### Zone B: The Month Grid (Right, 75% Width)
*   **Widget:** `GridView.count(crossAxisCount: 3, childAspectRatio: 2.0)`.
*   **Content:** 12 Blocks (Jan–Dec).
*   **Interaction:**
    *   **Tap:**
        1.  Updates `selectedMonth`.
        2.  **Action:** Closes the Modal immediately.
        3.  **Navigation:** The Main View jumps (scrolls) to the specific `Year + Month` coordinate.

### 4.3. Dismissal Logic
*   **Auto-Hide:** Tapping a **Month** in Zone B.
*   **Manual Hide:** Tapping the Scrim (Blurred area below the panel) or dragging the handle up.
*   **No-Op:** Tapping a **Year** in Zone A updates state but keeps panel open (allowing user to select Year THEN Month).

---



### 5.2. Scroll Sync Logic
*   **Challenge:** The "Header Title" must update dynamically as the user scrolls through the infinite list.
*   **Solution:** Use `InViewNotifierList` or calculate index offsets.
    *   Listen to `ScrollController`.
    *   `currentMonthIndex = (scrollOffset / approximateMonthHeight).floor()`.
    *   Update Header State variable `focusedMonth`.

### 5.3. Gesture Hierarchy
1.  **Pull Down (at Scroll Top):**
    *   If `scrollOffset == 0` AND User drags down:
    *   **Action:** `GoRouter.go('/year')`. (Transition to Yearly View).
    *   *Visual:* Reveal "Pull for Yearly View" indicator behind the list.
2.  **Tap (Day Cell):**
    *   **Action:** `GoRouter.go('/day/$date')` or expand to Daily View.
3.  **Tap (Week Number 'W35'):**
    *   **Action:** `GoRouter.go('/week/$year/35')`.

---

## 6. Performance Optimization
*   **Slivers are Mandatory:** Do not use standard `ListView`. Use `CustomScrollView` with `SliverList` to ensure that months scrolled off-screen are garbage collected immediately.
*   **Sticky Headers:** Use `SliverPersistentHeader` for the "Day Header Row" (S, M, T...) so it remains visible while months scroll beneath it.






### 4.2. Yearly View
*   **Trigger:** Click Header or Pull Down from Monthly.
*   **Layout:**
    *   Vertical list of **Quarter Blocks**.
    *   **Row 1:** Q1 Label (Left) spanning 3 rows.
    *   **Row 1-3:** Month Abbr (Jan, Feb, Mar) + Week Grid (W1...W5).
    *   *Note:* W5 block width adjusts if month has 4 or 5 weeks.
*   **Interaction:** Clicking a "W##" block navigates main screen to that specific Week Scope.
## 1. Architectural Overview
The **Yearly Command Deck** is a high-performance, interactive virtualization of the Gregorian calendar. It serves as the root navigation node for the temporal data structure.

**Core Logic:** The view renders a **3-Dimensional Data Grid**:
1.  **X-Axis (Temporal Flow):** Paged navigation between years (Swipe Left/Right).
2.  **Y-Axis (Structure):** Vertical stacking of Quarters (Q1–Q4).
3.  **Z-Axis (Granularity):** Semantic Zoom level (Standard 1-Year vs. Compact 2-Year).

---

## 2. UI Specification & Theming

All visual elements must rely on abstract theme tokens to support dynamic styling (Light/Dark/OLED). Hardcoded hex values are strictly prohibited in the layout layer.

### 2.1. Color Semantics
| Token | Reference (`Theme.of(context)`) | Application |
| :--- | :--- | :--- |
| **Background** | `colorScheme.background` | The deep canvas background (OLED Black/Dark Grey). |
| **Surface** | `colorScheme.surface` | The background of the Week Capsule. |
| **Surface Variant** | `colorScheme.surfaceVariant` | Border color for unselected capsules. |
| **Accent** | `colorScheme.primary` | Selected Week border, Quarter Labels (Q1), Active Year. |
| **Accent Highlight** | `colorScheme.primaryContainer` | Background fill for the *Active Week* capsule. |
| **Text Primary** | `colorScheme.onSurface` | Week Numbers (W12), Year Header. |
| **Text Secondary** | `colorScheme.onSurfaceVariant` | Day Ranges (01-07), Month Labels (JAN). |

### 2.2. Typography & Dynamic Labels
*   **Year Header:** `DisplaySmall` (Bold). Dynamic value: `currentYear`.
*   **Quarter Label:** `HeadlineMedium` (Bold, Accent Color). Static: "Q1", "Q2".
*   **Month Label:** `LabelMedium` (Uppercase, Text Secondary). Dynamic: Short Month Name (Jan, Feb).
*   **Week Capsule (Primary):** `TitleSmall` (Bold, Text Primary). Dynamic: "W" + `weekNumber`.
*   **Week Capsule (Secondary):** `BodySmall` (Text Secondary). Dynamic: `startDay` + "-" + `endDay` (e.g., "04-10").

---

## 3. Functional Layout Logic (The "3x4 + 1" Grid)

The rendering engine must handle the irregular structure of the Gregorian calendar where months have 4 or 5 weeks.

### 3.1. Grid Composition Algorithm
For every Quarter (Q1-Q4):
*   **Layout:** `Row(CrossAxisAlignment.start)`
    *   **Left Column:** Fixed width container. Renders Quarter Label ("Q1"). Spans vertical height of 3 months.
    *   **Right Column:** `Column` containing 3 `MonthRow` widgets.

### 3.2. The MonthRow Component
*   **Input:** `MonthData` object.
*   **Layout:** `Row(MainAxisAlignment.start)`
    *   **Label:** Fixed width `SizedBox`. Renders Month Abbreviation.
    *   **Grid:** 4-week, 4-week, 5-week structure A `Wrap` or `Row` of `WeekCapsule` widgets. 
The month names are now explicitly aligned with their corresponding 4-week sections.
The 5th week for each quarter is now in its own, separate empty row.New floating quarter (Q) headers are now positioned just under the third month of each quarter, downward-offset and specifically aligned with the 5th week of that third month.
Crucially, the 5th week of the third month (and indeed all 5th weeks within a quarter) is now aligned in the 4th column of the week grid, to achieve the specific visual layout 

---

## 4. Component: The Week Capsule

This is the atomic interactive unit.

### 4.1. Logic (Dart)
```dart
class WeekCapsuleData {
  final int weekNumber;
  final DateTime startDate;
  final DateTime endDate;
  final bool isActive; // True if this is the current real-time week
}
```

### 4.2. Visual States
1.  **Standard Mode (Zoom 1.0):**
    *   **Container:** Rounded Rect (`borderRadius: 8.dp`). Border: 1px `SurfaceVariant`.
    *   **Content:** Vertical Column. Top: `Text(dayRange)`. Bottom: `Text("W$num")`.
    *   **Active State:** Border becomes `Accent`. Background becomes `Accent Highlight` (20% opacity).
2.  **Compact Mode (Zoom < 0.6):**
    *   **Container:** Smaller Square.
    *   **Content:** Center: `Text("W$num")`.
    *   **Optimization:** `dayRange` Text widget is unmounted/hidden (`Visibility.gone`).
5.1. Yearly View (The "3x4 + 1" Grid)
Adaptive Rendering Strategy:

Wrap the view in a LayoutBuilder.

Logic:

maxWidth > 600dp (Tablet/Wide Fold): Render the "3x4 + 1" Grid (Quarter columns side-by-side).

maxWidth < 600dp (Standard Phone): Fallback to a Vertical Quarter List.

Each Quarter stacks vertically.

Inside the Quarter, use a Wrap widget for weeks to handle the "5th Week" overflow naturally without rigid row constraints.

Constraint: Avoid hardcoded grid coordinates. Use flow-based layouts to prevent overflow errors on narrow devices.

---

## 5. Interactions & State Machine

### 5.1. Navigation Gestures
*   **Horizontal Pan (Main View):**
    *   **Implementation:** `PageView.builder`.
    *   **Behavior:** Swiping left decrements `currentYear`. Swiping right increments.
    *   **Physics:** `PageScrollPhysics` (Snap to year).
*   **Tap (Week Capsule):**
    *   **Action:** Navigate to **Main Execution View** (Weekly/Hourly).
    *   **Payload:** Pass `startDate` of the selected week. Set `ViewScope` to `WEEK`.
    *   **Transition:** `GoRouter.go('/week/$year/$weekNumber')`.

### 5.2. Semantic Zoom (The "Eagle Eye")
*   **Input:** `ScaleUpdateDetails` (Pinch gesture).
*   **State Variable:** `zoomLevel` (double, 0.5 to 1.5).
*   **Behavior:**
    *   If `scale < 0.7`: Transition to **Compact Mode**. The `MonthRow` height reduces. The PageView now renders 2 Years vertically (Current + Next) or simply fits more content.
    *   If `scale > 0.9`: Transition to **Standard Mode**. Restore full details.

### 5.3. Year Selection (Header)
*   **Input:** Tap on Year Header (`2025`).
*   **Action:** Open `ModalBottomSheet` or `Dialog`.
*   **Content:** `GridView.count(crossAxisCount: 4)`.
    *   Displays range: `currentYear - 10` to `currentYear + 10`.
*   **Interaction:** Tapping a year closes dialog and jumps `PageView` to that index.


### 6.3. Performance Optimization
*   **Const Constructors:** Use `const` on all static labels (Month names, Quarter labels) to prevent rebuilds.
*   **RepaintBoundary:** Wrap the `YearGrid` in a `RepaintBoundary` to prevent the entire calendar from redrawing during minor animations (like the ripple effect on a capsule tap).
*   **Lazy Building:** The `PageView.builder` ensures only the visible years (current, prev, next) are in memory.



---

## 5. Feature Workflows

### 5.1. Create New Task (Smart Sheet)
*   **Trigger:** Center FAB (+) on Task Deck.
*   **UI:** "Blitz" Input Field.
    *   *Top:* Title Input + keyboard.
    *   *Mid:* Context/Project Buttons.
    *   *Time Association:* A simplified Timeline visualizer. User taps existing "Blocks" to link this task to them (Multi-select allowed).
*   **Logic:** If no block selected -> Saved to "Inbox".

### 5.2. Block/Task Association Logic
*   **Logic:** Relationships are Many-to-Many.
*   **Visual:**
    *   If a Task is linked to "Meeting A (10:00)" and "Review B (14:00)", it appears in Zone C whenever user selects Block A or Block B.
    *   It also appears in "Day Scope" list.

---






---

## 5. Specialized Views

### 5.1. Yearly View (The "3x4 + 1" Grid)
**Visual Reference:** Matches provided mockup.
**Layout:**
*   **Grid Container:** CSS Grid.
*   **Rows:** 4 Rows (representing Q1, Q2, Q3, Q4).
*   **Columns:**
    *   **Col 1 (Quarter Label):** `Q1`, `Q2` etc. (Spans 3 rows vertically).
    *   **Col 2 (Month Label):** `Jan`, `Feb`, `Mar`.
    *   **Col 3-6 (Standard Weeks):** `W1`, `W2`, `W3`, `W4`.
    *   **Col 6 (Overflow Week):** `W5` that apoaers on 4th row on quarter .
*   **Logic:**
    *   Months 1 & 2 &3 of a quarter have 4 week columns.
    *   4th row that dosnt contain a month name have the 5th week aligned with Col 6
*   **The "Capsule" Component (Week Block):**
    *   **Shape:** Rounded Rectangle. Background: Dark Slate Grey.
    *   **Content:**
        *   *Left:*  Day Number of the month of the first day of the particular week (Opacity 0.5, Small).
        *   *Right:* Week Number (e.g., **W19**) (Bold, White).
        *   *State:* `ActiveWeek` is highlighted .
*   **Interaction:** Tapping a Capsule navigates Main View to that Week Scope.

### 5.2. Monthly View
**Trigger:** Pull Down from Week Scope header.
**Layout:** Standard Calendar Grid.
**Interaction:** Vertical Infinite Scroll. Pull Down triggers transition to Yearly View.

---

## 6. Feature Screens (Creation Workflows)

### 6.1. Add New Task Screen
**Trigger:** Center Blue FAB.
**UI Components:**
1.  **Header:** "New Task" + Close Button.
2.  **Input Field:** Large text area for Title.
3.  **Attribute Row:**
    *   *Context Button:* Select `@Home`, `@Work`.
    *   *Project Button:* Select Project.
    *   *Tag Button:* Add `#Urgent`.
4.  **Time Association (The "Mini-Stream"):**
    *   A horizontal scrollable timeline (visual replica of Zone B).
    *   **Action:** User taps existing Time Blocks to "Link" this task to them.
    *   *Visual:* Selected blocks turn Blue.
5.  **Footer:** "Save" (Add to Deck) or "Save & New".

### 6.2. Add Time Block Screen
**Trigger:** Secondary Floating Button (Bottom Right).
**UI Components:**
1.  **Header (Range Selector):**
    *   Visual representation of the day's timeline.
    *   **Interaction:** User drags two handles (Start/End) on a ruler to define the block's duration.
    *   *Feedback:* "14:00 - 16:30 (2h 30m)".
2.  **Title Input:** "Block Name" (e.g., Deep Work).
3.  **Color Picker:** Horizontal swatch list.
4.  **Task Association:**
    *   "Add Tasks to this Block" button.
    *   Opens a checklist of existing tasks (from Inbox or Today).
5.  **Footer:** "Create Block".

---

## 7. Settings & Configuration

**Location:** Accessible via User Avatar in Header or Sidebar.
**Configurable Variables:**
*   **First Day of Week:** Options: `Saturday` (Default), `Sunday`, `Monday`. affects Zone A Strip and Yearly Grid calculation.
*   **Default Block Duration:** (e.g., 30m, 1h).
*   **Ghost Block Behavior:** `Merge Adjacent` (True/False).
*   **Theme:** System/Light/Dark/OLED Black.
*   **Haptics:** On/Off (Crucial for "Blitz" gestures).

---


6. Core Data Architecture & State Store
6.1. Unified Schema Definition (Isar/SQL)
The application adheres to an Offline-First architecture using Hybrid Logical Clocks (HLC) for conflict resolution. All entities are local-first; sync is a background replication process.

Entity: TimeBlock
Purpose: Represents a defined span of time. Can be a unique instance or a hydrated instance of a recurring rule. | Column | Type | Constraints | Description | | :--- | :--- | :--- | :--- | | id | UUID | PK | Client-generated V4 UUID. | | parent_rule_id | UUID | Nullable, Index | If populated, links to a RecurrenceRule. | | start_time | Int64 | Index | Unix Epoch Timestamp (UTC). | | end_time | Int64 | Index | Unix Epoch Timestamp (UTC). | | title | String | | Display label. | | color_token | String | | Semantic color key (e.g., blockTeal), NOT Hex. | | hlc_timestamp | String | Index | YYYY-MM-DDTHH:mm:ss.sss-COUTNER-NODEID. Conflict winner. | | is_deleted | Bool | Default(False) | Soft delete flag for sync. |

Entity: Task
Purpose: actionable unit of work. | Column | Type | Constraints | Description | | :--- | :--- | :--- | :--- | | id | UUID | PK | Client-generated V4 UUID. | | title | String | | Raw text content. | | status | Enum | Index | TODO, COMPLETED, ARCHIVED. | | scope_date | Int64 | Nullable, Index | If set, task is pinned to this specific date (Day Scope). | | hlc_timestamp | String | Index | Conflict winner. |

Entity: TaskBlockLink
Purpose: Many-to-Many Junction Table. | Column | Type | Constraints | Description | | :--- | :--- | :--- | :--- | | task_id | UUID | Index | FK Task.id. | | block_id | UUID | Index | FK TimeBlock.id. |

6.2. Recurrence Strategy: The "Hydration" Model
To eliminate complex runtime RRule parsing during queries, the system uses Pre-emptive Hydration.

Master Definition: Stored in a RecurrencePatterns table.

Hydration Trigger: A background worker (WorkManager) runs daily. It calculates instances for Today + 90 Days.

Storage: Instances are written to TimeBlock with a populated parent_rule_id.

Edit Logic:

Edit Instance: parent_rule_id is nullified. Block becomes independent.

Edit Series: Update RecurrencePatterns, delete future linked TimeBlock rows, re-hydrate.

6.3. Global Application State (Riverpod/Bloc)
The app state is a strictly typed immutable object. No side effects allowed outside Repositories.

Dart

@freezed
class AppState with _$AppState {
  const factory AppState({
    required DateTime focusedDate,        // The date currently centered in the UI
    required ViewScope viewScope,         // BLOCK | DAY | WEEK | MONTH | YEAR
    required String? activeBlockId,       // Currently selected block (filters Task Deck)
    required Set<String> activeFilters,   // Context/Project IDs
    required bool isEditMode,             // True during Drag/Drop operations
  }) = _AppState;
}
State Transition Logic (Reducers):

Escalation (Day -> Week): activeBlockId MUST be set to null. focusedDate remains current.

Selection (Tap Block): activeBlockId updates. viewScope is clamped to BLOCK.

Navigation (Swipe Day): focusedDate updates. Queries re-fire. activeBlockId is nullified.







---

## 5. Specialized Views

### 5.1. Monthly View
**Trigger:** Pull Down from Week Scope or Swipe Line 2 in Header.
**Layout:** 8-Column Grid.
*   **Column 1:** **Week Number** (e.g., W35). Styling: Muted/Bold.
*   **Columns 2-8:** Days of the Week (Sat...Fri).
*   **Interaction:**
    *   Vertical Infinite Scroll (Month by Month).
    *   Tap `W##`: Jumps to Week Scope.
    *   Tap `Day`: Jumps to Day Scope.
    *   Pull Down: Transitions to Yearly View.

### 5.2. Yearly View
**Trigger:** Tap Header Line 1.
**Layout:** "3x4 + 1" Grid (Quarters vertical, Months horizontal).
**Capsules:** `W##` blocks act as navigation buttons to specific weeks.
5.2.1. Yearly View (The "3x4 + 1" Grid)
Adaptive Rendering Strategy:

Wrap the view in a LayoutBuilder.

Logic:

maxWidth > 600dp (Tablet/Wide Fold): Render the "3x4 + 1" Grid (Quarter columns side-by-side).

maxWidth < 600dp (Standard Phone): Fallback to a Vertical Quarter List.

Each Quarter stacks vertically.

Inside the Quarter, use a Wrap widget for weeks to handle the "5th Week" overflow naturally without rigid row constraints.

Constraint: Avoid hardcoded grid coordinates. Use flow-based layouts to prevent overflow errors on narrow devices.

---

## 6. Creation Screens
All editor screens must strictly adhere to the **Chronos-Blitz Design System** using Flutter’s `ThemeData` and `ColorScheme`.
*   **Typography:** *Manrope* (Headings: Bold/ExtraBold, Body: Medium).
*   **Surface Layers:**
    *   **Base:** `colorScheme.surface` (Dark Grey/Almost Black).
    *   **Zone A (Header):** `colorScheme.surfaceContainerLow`.
    *   **Zone C (Form):** `colorScheme.surfaceContainer` (Slightly lighter than base to create depth).
*   **Input Fields:** `InputDecoration` with `border: InputBorder.none` for a clean, modern look. Hints use `onSurfaceVariant`.
*   **Color Palette (Block Semantics):**
    *   The Color Picker must map to semantic Theme Extensions: `blockTeal`, `blockOrange`, `blockRed`, `blockPurple`, `blockBlue`.
### 2. Shared Component: The "Editor Navigation" (Zone A)
Both the Task Editor and Time Block Editor share a specialized version of the Main Header.

#### 2.1. The Interactive Header
*   **Role:** Context switcher. While editing, changing the day here moves the "Target Date" for the task/block.
*   **Visuals:**
    *   **Top Row:** "Edit Task" or "New Block" Title + "Three Dot" Menu.
    *   **Bottom Strip:** The **Weekly Strip (Day Selector)**.
*   **Interaction Logic:**
    *   **Tap Day:** Updates `EditorState.selectedDate`.
    *   **Transition:** The Timeline (Zone B) immediately animates (`PageScrollPhysics`) to the selected day's schedule.

---
---
### 3. Screen A: The Time Block Editor (The "Canvas")

**Purpose:** Creating space in the day. Focus is on *Time Range* and *Category*.

#### 3.1. Zone B: The "Drawing" Timeline
This is the core innovation. The timeline is an interactive canvas.

*   **State:**
    *   `existingBlocks`: Read-only, dimmed opacity (0.5).
    *   `ghostBlocks`: Interactive empty spaces.
    *   `draftBlock`: The block currently being drawn/edited.
*   **Gesture Logic (The "Draw" Physics):**
    *   **Widget:** `GestureDetector` overlaid on Ghost Blocks.
    *   **OnLongPressStart:**
        1.  Calculate `timeSlot` from Y-coordinate (snapped to 15m).
        2.  Initialize `draftBlock` at `startTime: timeSlot`, `duration: 15m`.
        3.  Trigger `HapticFeedback.medium()`.
    *   **OnLongPressMoveUpdate (Drag):**
        1.  Update `draftBlock.endTime` based on finger Y-position.
        2.  **Constraint:** `endTime` cannot exceed `nextExistingBlock.startTime`. Use `math.min()` to clamp.
        3.  **Visual:** The block stretches vertically as the user drags down.
    *   **OnLongPressEnd:**
        1.  Finalize `draftBlock` duration.
        2.  Open Zone C (Form) if not already fully expanded.

#### 3.2. Zone C: The Block Attributes Form
Located below the timeline.

*   **Layout:** `Column` inside a `SingleChildScrollView`.
*   **Row 1: Title & Color Identity:**
    *   **Left:** **Color Picker Button**. A circular `InkWell` displaying the current `draftBlock.color`. Tapping it opens a horizontal scroll of color swatches (Teal, Orange, Red, etc.).
    *   **Right:** **Title Input**. Large text (`headlineSmall`), bold. Auto-focus if block was created via FAB, no-focus if created via Drawing.
*   **Row 2: Time Inputs (Manual Override):**
    *   Two `Chip` widgets displaying Start/End time. Tapping them opens the **Cupertino Wheel Picker**.
*   **Row 3: Association Section:**
    *   **Header:** "Add Tasks" (+ Icon).
    *   **Content:** A list of "Unscheduled Tasks" available to be linked to this block.
*   **Row 4: Attributes:**
    *   **Tags:** Wrap widget with `ChoiceChip` style inputs (Work, Urgent).
    *   **Notifications:** "15 min before" pill with a close (x) icon.

#### 3.3. The Floating Action Dock
Pinned to the bottom right (or bottom center).
*   **Discard:** A "Text Button" or small secondary button labeled "Discard".
    *   *Logic:* Shows a confirmation dialog ("Discard unsaved block?") appearing from the bottom.
*   **Save:** A Large Floating Action Button (FAB) with a **Checkmark**.
    *   *Logic:* Validates collision -> Commits to Database -> Pops screen.
**Trigger:** "New Block" FAB option OR Tapping (+) on a Ghost Block.
It integrates the "Drawing on Timeline" physics, the Material You aesthetic, and the specific layout requirements (Zone A/B/C) defined in your project structure.

---

### 4. Screen B: The Task Editor (The "Detail")

**Purpose:** Defining the "What". Focus is on *Content* and *Subtasks*.

**Trigger:** "New Task" FAB option. new task button on the add block screen 
**UI Layout:**

#### 4.1. Zone B: The "Association" Timeline
In the Task Editor, the timeline is *not* for drawing, but for **Scheduling/Dropping**.

*   **Visuals:** Shows the day's blocks.
*   **Interaction:**
    *   **Tap Block:** Assigns the Task to that Time Block. The Block highlights, others dim.
    *   **Tap Ghost Block:** Prompts to "Create Block wrapping this task".

#### 4.2. Zone C: The Task Form
*   **Header:** Large Title Input (`headlineMedium`).
*   **Subtask Engine:**
    *   **Widget:** `ReorderableListView` (shrinkWrap: true).
    *   **Item:** `Row(DragHandle, Checkbox, TextField, DeleteIcon)`.
    *   **"Add Subtask":** Button adds a new line and focuses it.
*   **Metadata Row (Horizontal Scroll):**
    *   **Project Chip:** "No Project" (Default) -> Opens Project Picker Sheet.
    *   **Context Chip:** "@Work" -> Opens Context Picker Sheet.
    *   **Tag Chips:** "#Urgent", "#DeepWork".
*   **Duration Slider:**
    *   If the task is Unscheduled, a slider allows setting "Estimated Duration" (e.g., 45m).

---

### 5. Implementation Code Snippets (Logic)

#### 5.1. The "Drawing" Physics (Zone B)
```dart
GestureDetector(
  onLongPressStart: (details) {
    // 1. Map pixel Y to Time (e.g., Y=100 -> 09:15)
    final startTime = _pixelToTime(details.localPosition.dy);
    
    // 2. Find the specific Ghost Block this tap occurred in
    final ghostBlock = _findGhostBlockAt(startTime);
    
    // 3. Initialize Draft
    setState(() {
      _isDrawing = true;
      _draftBlock = TimeBlock(
        start: startTime, 
        end: startTime.add(Duration(minutes: 15)),
        color: AppTheme.blockTeal
      );
      _activeGhostRange = ghostBlock; // Store max boundaries
    });
    HapticFeedback.mediumImpact();
  },
  
  onLongPressMoveUpdate: (details) {
    // 1. Calculate new end time
    final rawEndTime = _pixelToTime(details.localPosition.dy);
    
    // 2. Constraint: Cannot draw past the Ghost Block's natural end
    // (i.e., cannot draw over an existing block)
    final safeEndTime = rawEndTime.isAfter(_activeGhostRange.end) 
        ? _activeGhostRange.end 
        : rawEndTime;

    setState(() {
      _draftBlock.end = _snapToGrid(safeEndTime, interval: 15);
    });
  },
  
  onLongPressEnd: (_) {
     setState(() => _isDrawing = false);
     // Expand Zone C form for details
     _scrollController.animateTo(_formPosition, duration: kThemeAnimationDuration);
  },
)
```

#### 5.2. The Color Picker (Zone C)
```dart
Widget _buildColorPicker() {
  return Row(
    children: [
      // The Trigger
      GestureDetector(
        onTap: () => setState(() => _isColorMenuOpen = !_isColorMenuOpen),
        child: AnimatedContainer(
          duration: Duration(milliseconds: 200),
          width: 32, height: 32,
          decoration: BoxDecoration(
            color: _draftBlock.color,
            shape: BoxShape.circle,
            border: Border.all(color: Theme.of(context).colorScheme.onSurface, width: 2)
          ),
        ),
      ),
      // The Expandable Menu
      AnimatedSize(
        duration: Duration(milliseconds: 300),
        child: _isColorMenuOpen 
          ? Row(
              children: [
                 _colorOption(AppColors.teal),
                 _colorOption(AppColors.orange),
                 _colorOption(AppColors.red),
              ]
            )
          : SizedBox.shrink(),
      )
    ],
  );
}
```

---

### 6. Summary of latest UI Features
1.  **Ghost Drafting:** The ability to physically "draw" a block on the timeline using long-press and drag.
2.  **Smart Clamping:** Collision detection prevents drawing blocks over existing appointments.
3.  **Contextual Header:** The Main Header transforms into a date-selector for the item being created.
4.  **Unified Form Layout:** Consistent "Title + Color + Attributes" layout across both Task and Block editors.
5.  **Floating Commit Dock:** A unified "Discard/Save" floating UI at the bottom right.


---



# Module: Reminders & Advanced Recurrence Engine

## 1. Architecture: The "Entity" Approach

In Chronos-Blitz, a **Reminder** is not merely a property of a Task. It is a standalone data entity with a Many-to-One relationship with Tasks and Time Blocks.

### 1.1. Data Models
*   **The Parent (Task/Block):** Holds the `RecurrenceRule` (RRULE String).
*   **The Reminder Object:**
    *   `id`: Unique Identifier.
    *   `parentId`: Link to Task/Block.
    *   `triggerAt`: DateTime (Absolute).
    *   `type`: Enum (`standardNotification`, `fullScreenAlarm`).
    *   `offset`: Duration? (e.g., "15 min before") - Optional, calculated on creation.
    *   `isRecurring`: Boolean (Inherited from parent logic).

---

## 2. The Reminders Manager UI
**Reference:** *Screenshots 2 & 4 (The Red-Header Dialog)*

This modal acts as the control center for all notifications associated with a specific Task or Block.

### 2.1. Visual Construction
*   **Container:** A centered Dialog or Bottom Sheet with `ClipRRect` (Rounded Corners).
*   **The Header (Distinctive Feature):**
    *   **Color:** `Color(0xFFD32F2F)` (Material Red 700) or `colorScheme.errorContainer`.
    *   **Content:**
        *   **Title:** "Reminders" (White/OnError text).
        *   **Height:** Fixed ~56px.
*   **The Body:** `colorScheme.surfaceContainerHigh` (Dark Grey, e.g., `#1E1E1E`).

### 2.2. The Multi-Reminder List
The body contains a `ListView` allowing multiple distinct alarms for a single event.

*   **List Item Structure:**
    *   **Row 1 (Date):**
        *   *Icon:* `calendar_today` (size 18, grey).
        *   *Text:* Relative date logic ("Yesterday", "Today", "22 December").
        *   *Action:* **Trash Icon** (`delete_outline`) aligned right. Tapping removes this specific reminder instance.
    *   **Row 2 (Time):**
        *   *Icon:* `schedule` (size 18, grey).
        *   *Text:* 24h format ("09:00").
    *   **Row 3 (Intensity):**
        *   *Icon:* `alarm` (size 18, grey).
        *   *Label:* "Full screen notification".
        *   *Control:* **Switch Widget** (Red track when active).
        *   *Logic:*
            *   **Off:** Standard Push Notification (System Tray).
            *   **On:** Android Full Screen Intent (Wakes up phone, rings like an alarm clock - *See Section 5*).

### 2.3. Footer Actions
*   **"ADD MORE":** Text Button (Red). Adds a default reminder entry (current time + 1 hour) to the list for editing.
*   **"OK":** Text Button (Red). Commits changes to the database and schedules the `AndroidAlarmManager`.

---

## 3. The Temporal Input (Wheel Picker)


When a user taps the Time or Date in the Reminder List, this picker appears.

### 3.1. UI Specifications
*   **Widget:** `CupertinoDatePicker` wrapped in a specific theme context to force Dark Mode.
*   **Overlay Style:**
    *   **Background:** Dark Grey/Black (`#121212`).
    *   **Selection Highlight:** A rounded rectangular border with `BorderSide(color: Colors.red, width: 1.5)`. This matches the "Red" accent of the Reminder module.
*   **Columns:**
    *   **Column 1 (Date):** "Sun, 16 Nov", "Yesterday", "Today". *Note: This hybrid relative/absolute list requires a custom `FixedExtentScrollController` mapping indices to Dates.*
    *   **Column 2 (Hour):** 00-23.
    *   **Column 3 (Minute):** 00-59.

---

## 4. The Recurrence Engine (The "Repeat" System)


This is the logic that governs how Tasks, Blocks, and their associated Reminders regenerate.

### 4.1. Visual Construction
*   **Header:** Identical Red Header to Reminders, but contains a **Master Toggle Switch**.
    *   *Logic:* If Toggle is OFF, the body is disabled/dimmed. If ON, recurrence is active.
*   **Body (Form):**
    *   **Frequency Input:**
        *   Label: "Every".
        *   Input: Number Field (Underlined).
        *   Dropdown: "Day", "Week", "Month", "Year".
    *   **Conditional Modifiers (Dynamic):**
        *   *If Month is selected:* Show **"Last day of month"** Checkbox (Red tick box). This handles the "Feb 28 vs Feb 29" edge cases.
    *   **Termination Logic ("Ends"):**
        *   Radio Group (Red selection dot).
        *   **Option A:** "Never" (Infinite loop).
        *   **Option B:** "On Date" (Triggers Date Picker).
        *   **Option C:** "After occurrences" (Input: Integer).

### 4.2. The "Natural Language" Feedback
*   **Visual:** Small grey text at the bottom of the dialog (*"11 November, 30 November, 30 April 2026..."*).
*   **Technical Implementation:**
    *   Use the `rrule` Dart package.
    *   As the user changes inputs (Every 5 Months), real-time generate 5 instances of the `RecurrenceRule`.
    *   Display these preview dates so the user confirms the math is correct before saving.

---
### 10.1. Module: The "Review Deck" (Insights)

**A. Purpose:** To provide users with a high-level overview of their productivity and progress, transforming the app from a simple planner into a strategic tool.

**B. Trigger & Location:** Accessible via a new "Stats" icon in the more options pop up on the footer . It opens a dedicated, full-screen view.

**C. Layout & Components:**
The view is a `CustomScrollView` containing several `Sliver` components.

1.  **SliverAppBar (Header):**
    *   Title: "Review Deck".
    *   Actions: A date range selector (`Chip`s for "This Week", "This Month", "This Quarter"). Defaults to "This Week".

2.  **SliverToBoxAdapter (KPI Cards):**
    *   A horizontally scrolling `ListView` of key performance indicators.
    *   **`KPIWidget`:** A card displaying a large number, a title, and a small trend indicator (e.g., "+5% vs last week").
    *   **Examples:** "Tasks Completed", "Hours Blocked", "Most Productive Day".

3.  **SliverList (Overdue Tasks):**
    *   A clear, non-interactive list of all tasks where `isCompleted == false` and `dueDate < now()`.
    *   Each item has a "Quick Reschedule" button.

4.  **SliverList (Project Progress):**
    *   A list of all active projects.
    *   Each item displays the project name and a `LinearProgressIndicator` showing `(completed tasks / total tasks)`.

**D. Logic:**
*   The `ReviewDeckProvider` will listen to the selected date range.
*   It will query the `daily_stats` table for quick KPI lookups and the main `tasks` table for overdue/project calculations.
*   All data is read-only in this view. Tapping an item navigates the user back to the relevant task or project in the main app.

### 10.2. Module: Global Search & Command Palette

**A. Purpose:** To provide a single, universal entry point for finding any piece of information and executing common actions with maximum speed.

**B. Trigger & Location:**
*   A persistent "Search" icon (`search`) in the `SmartHeader` (Zone A).
*   Opens as a `showGeneralDialog` with a fade/scale transition for a seamless feel.

**C. UI/UX:**
*   **Layout:** A full-screen modal with a blurred background (`BackdropFilter`).
*   **Input Field:** A prominent, auto-focused `TextField` at the top of the screen.
*   **Results Area:** A `ListView` that updates in real-time as the user types. Results are grouped by category.

**D. Search Logic (Debounced):**
*   The `SearchProvider` will listen to the input `TextField`. Input is debounced by 300ms to prevent excessive queries.
*   **Query Scope:** The search query runs against the local Isar database across multiple fields:
    *   `Tasks` (title, description)
    *   `TimeBlocks` (title)
    *   `Projects` (name)
    *   `Contexts` (name)
*   **Ranking:** Results are scored and ranked based on relevance (e.g., a match in a title is ranked higher than a match in a description).

**E. Command Palette Functionality (Future Enhancement):**
*   The search engine will be enhanced to recognize specific prefixes.
*   **`goto:`:** Typing `goto: next week` will show a command to navigate the main view.
*   **`filter:`:** Typing `filter: @work` will show a command to apply the "@Work" context filter.
*   **`new:`:** Typing `new: Call Mom #personal` will show a command to quick-add a task.
*   Executing a command dismisses the search UI and performs the action abd show a toast fir the result thr toast cinatins undo button to undo the action .


---

## 5. The Full Screen Alarm (Wake Up)

This is the UI triggered when a reminder is set to "Full Screen Notification".

### 5.1. Visuals & Interaction
*   **Background:** Dark Gradient with blurred orbs (Glassmorphism).
*   **Content:** Large Title ("Team Standup") and Time Range.
*   **Gesture Controls:**
    *   **Swipe Down:** Dismiss (Mark as Done/Seen).
    *   **Swipe Up:** Reschedule (Snooze).
*   **Reschedule Pop-up:** A 3x2 Grid Bottom Sheet appearing on swipe-up.
    *   *Options:* Today, Tomorrow, Weekend, Next Week, Pick Date.

---

## 6. The Complex Logic: "Series vs. Instance"

This is the backend logic required to support the UI shown.

### 6.1. Inheritance Rules
1.  **Time Block Recurrence:**
    *   If a Time Block repeats (e.g., "Weekly Team Sync"), the system creates "Ghost Instances" for future dates.
    *   **Reminders on Blocks:** If the Master Block has a reminder "15 min before", *every* generated instance inherits this.

2.  **Task Recurrence:**
    *   When a Task is marked "Completed", the Recurrence Engine looks at the rule.
    *   It generates a **New Task Entity** for the next due date.
    *   **Reminders:** The new task copies the Reminder configuration from the completed task, but updates the `triggerAt` date to match the new due date.

### 6.2. The "Edit" Conflict (The Pop-up)
When a user opens the "Reminders" dialog (Screenshot 2) on an item that is part of a repeating series, and deletes a reminder or changes the time:

*   **Trigger:** Clicking "OK" on the dialog.
*   **System Check:** `if (entity.isRecurring || entity.parentSeriesId != null)`
*   **Action:** Show "Update Scope" Dialog.
    *   **"This Event Only":** Detaches this specific date from the series (creates an Exception in RRULE). The reminder change applies only here.
    *   **"This and Future Events":** Updates the Master Rule. All future reminders are recalculated.

---

## 7. System Integration (Android/iOS)

### 7.1. Notification Channels
To achieve the UI shown in Screenshot 2 (Full Screen Toggle), we need two channels:

1.  **`channel_standard`:**
    *   Importance: `Default`.
    *   Sound: Default "Ding".
    *   Behavior: Shows in tray.

2.  **`channel_alarm` (Full Screen):**
    *   Importance: `High` / `Max`.
    *   Sound: Long ringtone.
    *   **Android Intent:** Must set `fullScreenIntent: true`.
    *   **Permission:** Requires `USE_FULL_SCREEN_INTENT` in `AndroidManifest.xml`.

### 7.2. Exact Alarms
*   The UI allows specific times like "09:00".
*   **Requirement:** Use `android_alarm_manager_plus` or `flutter_local_notifications` with `schedule(exact: true)`.
*   **Permission:** Must request `SCHEDULE_EXACT_ALARM` on Android 12+. 

## 7. Data Model & State (Zustand Store)
**A. Data Model:**
The `TimeBlock` entity is sufficient, storing an absolute `startDateTime` and `endDateTime`. No changes are needed here.

**B. Rendering Logic:**
The rendering logic will be separated from the data model. A `TimelinePainter` or similar utility will be responsible for generating "view models" for the timeline.

*   **Function Signature:** `List<TimelineBlockViewModel> getBlocksForDay(DateTime day, List<TimeBlock> allBlocks)`
*   **Logic:** For a given `day`, this function iterates through `allBlocks`.
    *   **Intra-day block:** Returns one `ViewModel` with `start` and `end` times.
    *   **Multi-day block:** If a block (e.g., Tue 10pm - Wed 3am) overlaps with the given `day` (e.g., Tuesday), it will generate a "clipped" `ViewModel` for that day.
        *   For Tuesday, it returns a ViewModel with `start: 10pm`, `end: 11:59pm`.
        *   For Wednesday, it returns a ViewModel with `start: 12:00am`, `end: 3am`.
*   The UI in Zone B will then render these `ViewModel` objects, not the raw `TimeBlock` data.

**C. All-Day Events:**
*   A dedicated, non-scrollable area will be added at the top of Zone B to host "all-day" event chips.
*   The `TimelinePainter` will identify blocks where `duration >= 24 hours` and return them in a separate list for this UI region.

---
### 7.1. Core Logic
*   **Ghost Calculation:** The frontend dynamically calculates `GhostBlocks` by subtracting `ScheduledBlocks` from the 24h array.
*   **State Variables:**
    *   `viewScope`: `BLOCK` | `DAY` | `WEEK` | `MONTH` | `YEAR`.
    *   `headerMode`: `DEFAULT` (Nav) | `BACK` (De-escalate).
    *   `activeGhostId`: Temporary ID for the selected empty slot.

### 7.2. Database Schema (No Changes from Phase 4)
*   **Tables:** `Users`, `TimeBlocks`, `Tasks`, `TaskBlockLinks`.
6.3. Recurrence Strategy: Hybrid Storage Model
To ensure Global Search and Conflict Detection work instantly without running a complex rule-parsing engine in memory, we use a Hydration approach.

The Master Rule: Stored in Tasks or TimeBlocks (e.g., RRULE:FREQ=WEEKLY;BYDAY=MO).

Hydration (Pre-generation):

On creation/update of a Recurring Rule, the app immediately calculates and inserts TimeBlock rows for the next 13 weeks .

Schema Addition: These rows have a parent_rule_id linking them to the master.



## 1. System Architecture & Tech Stack

### 1.1. Framework Essentials
*   **UI Toolkit:** Flutter 3.x (Material 3 & Cupertino hybrid).
*   **State Management:** **Riverpod**. Chosen for its ability to handle complex, interdependent streams (Timeline Position vs. Task Deck Scope) without context pollution.
*   **Navigation:** **GoRouter**. Essential for deep linking specific views (Year/Month/Week) and handling complex navigation stacks (Scope escalation).
*   **Local Database:** **Isar** or **Drift** (SQLite). Isar preferred for high-performance query speeds on large task lists.
*   **Date Utilities:** `intl` and `table_calendar` packages for complex week/quarter calculations.

### 1.2. Data Entity Relationships
1.  **TimeBlock:** The temporal anchor.
    *   Attributes: `id`, `startDateTime`, `endDateTime`, `title`, `colorHex`, `isSynced` (boolean).
    *   *Virtual Property:* `isGhost` (calculated at runtime for empty slots).
2.  **Task:** The actionable item.
    *   Attributes: `id`, `title`, `isCompleted`, `scope` (Inbox/Project), `priority`.
    *   **Relation:** Many-to-Many with `TimeBlock`. (A task can belong to the "Morning Deep Work" block and "Afternoon Review" block).

---


## 9. Infrastructure & Data Architecture

### 9.1. Local-First Principle
The application will be designed to be 100% functional offline. All UI components will read from and write to a local Isar/Drift database exclusively. Network operations will be handled by a separate, asynchronous service, ensuring the UI remains fast and responsive regardless of connectivity.

9.2. "Sync-Ready" Data Model (Conflict Resolution)
To prepare for multi-device synchronization without immediate server implementation, the schema must support Hybrid Logical Clocks (HLC). This prevents "last-write-wins" data loss when two devices edit the same task offline.

Column Name	Type	Description
id	String	PK. Client-generated UUID.
hlc_timestamp	String	The Conflict Solver. A hybrid timestamp (Physical Time + Logical Counter, e.g., 2023-10-27T10:00:00.000Z-001). Used instead of updated_at to determine the true latest version across devices.
is_deleted	bool	Soft delete flag.
sync_status	Enum	CLEAN, DIRTY, SYNCING.
9.3. Repository Pattern & Batching Strategy
Batching Logic (Future Proofing):

The app must not attempt to sync on every keystroke.

Debounce: Database writes for text inputs (e.g., Task Titles) should be debounced by 500ms.

Sync Triggers: The SyncService (stubbed for now) is designed to fire only on:

AppLifecycleState.paused (User backgrounds the app).

Timer Tick: Every 5 minutes if changes exist.

Manual Refresh: Pull-to-refresh actions.

Write Path:

UI calls repo.save(entity).

Repo generates new hlc_timestamp.

Repo sets sync_status = DIRTY.

Repo writes to Isar/Drift.
### 9.4. Data Registry & Backup
*   **Statistics:** A dedicated local table (`daily_stats`) will store aggregated, non-critical data (e.g., `{ date: '2023-10-27', tasks_completed: 15 }`). This can be generated by a daily background job and is used to power the "Insights" view quickly without expensive queries.
*   **Backup/Restore:** A `BackupService` will be implemented.
    *   **Export:** It will query all primary tables from Isar/Drift, serialize them to a single JSON file, and use the `share_plus` package to allow the user to save it.
    *   **Import:** It will parse the JSON file and perform bulk `upsert` operations into the database, replacing existing data.

---



11. Performance Optimization Strategy
11.1. Rendering Pipeline
The "Chronos-Blitz" interface relies on dense information displays. To maintain 60/120fps:

Repaint Boundaries: The TimelineWidget (Zone B) and TaskDeck (Zone C) must be wrapped in RepaintBoundary to prevent cascading redraws when the Header (Zone A) updates.

Const Constructors: All static UI elements (labels, icons) must use const constructors to bypass the Widget build cycle.

Opacities: Avoid Opacity widgets. Use Color.withOpacity() or strict RGBA values for alpha blending to avoid off-screen buffer rendering costs.

11.2. List Virtualization
Task Deck: Shall use SliverList exclusively. ListView is prohibited for the main task feed.

Calculations: Date formatting and Time Block geometry calculations must be memoized. Derived state (e.g., "Ghost Blocks") is calculated in a background Isolate or via computed Riverpod providers, never inside the build() method.

11.3. Database Query Optimization
Indices: All queries on TimeBlock must use composite indices on [start_time, end_time] to ensure O(log n) retrieval for the viewport.

Lazy Loading: The "Year View" loads data chunks (Quarters) on demand. The entire year is never loaded into memory simultaneously.

NEW SECTION HEADING: 12. Error Handling & Recovery
NEW SECTION TEXT:

12. Error Handling & Recovery
12.1. Global Error Boundaries
UI Level: Wrap Zone B and Zone C in individual ErrorBoundary widgets. A crash in the Timeline renderer must not crash the Task Deck.

Fallback: Display a "Reload View" button within the zone.

Logic Level: All Riverpod providers must implement AsyncValue handling (.when(data, loading, error)).

12.2. Database Integrity
Startup Check: On app initialization, run Isar.verify().

Corruption Recovery: If the database cannot open:

Rename the corrupt .isar file to .bak.

Initialize a fresh database instance.

Alert the user: "Database rebuilt. Triggering Sync to restore data."

Invoke SyncService.forcePull().

12.3. Undo/Redo Stack
Scope: Applied to Task Deletions and Time Block Moves.

Implementation: Command Pattern.

Action: MoveBlock(id, oldStart, newStart).

Undo: MoveBlock(id, newStart, oldStart).

Persistence: Stack is ephemeral (cleared on app restart). Stored in memory. Toast with "Undo" button executes the inverse command.




13. Dependency Injection (DI) Strategy
13.1. Provider Architecture (Riverpod)
The application utilizes a Provider-based DI system to ensure strict separation of concerns, testability, and memory safety.

A. Repository Layer (Singleton Scope)
Data access layers are instantiated lazily and kept alive during the app lifecycle.

blockRepositoryProvider: Interfaces with Isar for TimeBlock CRUD.

taskRepositoryProvider: Interfaces with Isar for Task CRUD.

settingsRepositoryProvider: Manages SharedPreferences/Hive for user configs.

B. Controller Layer (Auto-Dispose Scope)
Logic controllers are tied to the lifecycle of their specific Views/Widgets. They must use .autoDispose to prevent memory leaks when screens (like the Block Editor) are closed.

timelineControllerProvider: Manages the scroll offset and collision logic of Zone B. Disposes when Zone B is hidden (e.g., in Week Scope).

draftBlockProvider: Holds the temporary state of a block being created/edited. Disposes immediately upon Commit or Discard.

C. Service Locator Pattern
For non-UI services (Analytics, Notifications, Haptics), a dedicated ServiceLocator class abstracts the implementation.

Dart

// Usage: ServiceLocator.haptics.heavy();
abstract class HapticService {
  void heavy();
  void light();
}
Injection: These services are injected into Repositories via constructor, allowing easy mocking for Unit Tests.

13.2. Overrides & Testing
Root Override: The root ProviderScope allows overriding repositories with Mock versions during Integration Tests.

Dart

ProviderScope(
  overrides: [
    taskRepositoryProvider.overrideWithValue(MockTaskRepo()),
  ],
  child: ChronosApp(),
)