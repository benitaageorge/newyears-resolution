
// =====================================
// 1. SUPABASE CONNECTION
// =====================================

const SUPABASE_URL = "https://spdfgrysmcbiuuaplxam.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_sLD4EBRVQyzCfl8meGLUWg_RZDq_NUa";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


// =====================================
// 2. WAIT FOR PAGE TO LOAD
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    // HTML elements
    const addBtn = document.getElementById("addBtn");
    const modal = document.getElementById("resolutionModal");
    const cancelBtn = document.getElementById("cancelBtn");
    const form = document.getElementById("resolutionForm");
    const notes = document.getElementById("notes");

    const userNameInput = document.getElementById("userName");
    const resolutionInput = document.getElementById("resolutionText");

    // Colour palette
    const colorOptions = document.querySelectorAll(".color-option");

    let selectedColor = "#EBAAAA";

    let highestZ = 10;


    // =====================================
    // 3. CHECK HTML ELEMENTS
    // =====================================

    if (
        !addBtn || !modal || !cancelBtn ||
        !form || !notes || !userNameInput ||
        !resolutionInput || colorOptions.length === 0
    ) {
        console.error("One or more HTML elements are missing!");
        return;
    }


    // =====================================
    // 4. COLOUR PALETTE
    // =====================================

    function resetColor() {

        selectedColor = "#EBAAAA";

        colorOptions.forEach(option => {

            option.classList.remove("selected");

            if (option.dataset.color === selectedColor) {
                option.classList.add("selected");
            }

        });
    }


    colorOptions.forEach(option => {

        option.addEventListener("click", () => {

            colorOptions.forEach(btn => {
                btn.classList.remove("selected");
            });

            option.classList.add("selected");

            selectedColor = option.dataset.color;

            console.log("Selected colour:", selectedColor);

        });

    });


    // =====================================
    // 5. CURRENT DATE
    // =====================================

    function updateDate() {

        const dateElement = document.getElementById("currentDate");

        if (dateElement) {
            dateElement.textContent = new Date().toLocaleDateString(
                "en-IN",
                {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }
            );
        }
    }

    updateDate();


    // =====================================
    // 6. MODAL CONTROLS
    // =====================================

    addBtn.addEventListener("click", () => {
        modal.style.display = "flex";
    });


    function closeModal() {

        modal.style.display = "none";

        form.reset();

        resetColor();
    }


    cancelBtn.addEventListener("click", closeModal);


    modal.addEventListener("click", (event) => {

        if (event.target === modal) {
            closeModal();
        }

    });


    // =====================================
    // 7. RANDOM ROTATION
    // =====================================

    function getRandomRotation() {
        return Math.random() * 30 - 15;
    }


    // =====================================
    // 8. RANDOM POSITION
    // =====================================

    function getRandomPosition(note) {

        const maxX = Math.max(
            0,
            notes.clientWidth - note.offsetWidth
        );

        const maxY = Math.max(
            0,
            notes.clientHeight - note.offsetHeight
        );

        return {
            x: Math.random() * maxX,
            y: Math.random() * maxY
        };
    }


    // =====================================
    // 9. SAVE NOTE POSITION
    // =====================================

    async function saveNotePosition(note) {

        const x = note.offsetLeft;
        const y = note.offsetTop;

        console.log("Saving position:", x, y);

        const { data, error } = await supabaseClient
            .from("resolutions")
            .update({
                x_position: x,
                y_position: y
            })
            .eq("id", note.dataset.id)
            .select()
            .single();

        if (error) {

            console.error("Error saving note position:", error);

        } else {

            console.log("Position saved successfully:", data);

        }
    }


    // =====================================
    // 10. MAKE NOTES DRAGGABLE
    // =====================================

    function makeDraggable(note) {
        if (window.matchMedia("(max-width: 600px)").matches) return;

        let isDragging = false;

        let startMouseX = 0;
        let startMouseY = 0;

        let startNoteX = 0;
        let startNoteY = 0;


        note.addEventListener("pointerdown", (event) => {

            if (event.button !== 0) return;

            isDragging = true;

            startMouseX = event.clientX;
            startMouseY = event.clientY;

            startNoteX = note.offsetLeft;
            startNoteY = note.offsetTop;

            // Bring note to front
            highestZ++;
            note.style.zIndex = highestZ;

            note.style.cursor = "grabbing";

            note.setPointerCapture(event.pointerId);

            event.preventDefault();

        });


        note.addEventListener("pointermove", (event) => {

            if (!isDragging) return;

            const deltaX = event.clientX - startMouseX;
            const deltaY = event.clientY - startMouseY;

            let newX = startNoteX + deltaX;
            let newY = startNoteY + deltaY;

            const maxX = Math.max(
                0,
                notes.clientWidth - note.offsetWidth
            );

            const maxY = Math.max(
                0,
                notes.clientHeight - note.offsetHeight
            );

            newX = Math.max(0, Math.min(newX, maxX));
            newY = Math.max(0, Math.min(newY, maxY));

            note.style.left = `${newX}px`;
            note.style.top = `${newY}px`;

        });


        async function stopDragging() {

            if (!isDragging) return;

            isDragging = false;

            note.style.cursor = "grab";

            await saveNotePosition(note);

        }


        note.addEventListener("pointerup", stopDragging);

        note.addEventListener("pointercancel", stopDragging);

    }


    // =====================================
    // 11. CREATE A NOTE
    // =====================================

    function createNote(data) {

        const note = document.createElement("article");

        note.classList.add("note");

        // Database ID
        note.dataset.id = data.id;

        // Background colour
        note.style.backgroundColor = data.note_color || "#EBAAAA";

        // Rotation
        const rotation = Number(data.rotation) || 0;

        note.style.transform = `rotate(${rotation}deg)`;

        // Star
        const star = document.createElement("span");

        star.classList.add("note-star");
        star.textContent = "★";
        star.style.color = "#FFD700";

        // Author
        const author = document.createElement("div");

        author.classList.add("note-author");
        author.textContent = data.name;

        // Resolution
        const resolution = document.createElement("p");

        resolution.classList.add("note-text");
        resolution.textContent = data.resolution;

        // Date
        const date = document.createElement("span");

        date.classList.add("post-date");

        date.textContent = data.created_at
            ? new Date(data.created_at).toLocaleDateString(
                "en-IN",
                {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                }
            )
            : "";

        // Add elements
        note.appendChild(star);
        note.appendChild(author);
        note.appendChild(resolution);
        note.appendChild(date);

        // Add to board
        notes.appendChild(note);

        // Restore saved position
        note.style.left = `${Number(data.x_position) || 0}px`;
        note.style.top = `${Number(data.y_position) || 0}px`;

        // Stacking order
        highestZ++;
        note.style.zIndex = highestZ;

        // Enable dragging
        makeDraggable(note);

        return note;
    }


    // =====================================
    // 12. LOAD NOTES FROM SUPABASE
    // =====================================

    async function loadNotes() {

        console.log("Loading resolutions...");

        const { data, error } = await supabaseClient
            .from("resolutions")
            .select("*")
            .order("created_at", { ascending: true });

        if (error) {

            console.error("Error loading resolutions:", error);

            return;
        }

        notes.innerHTML = "";

        data.forEach((noteData) => {
            createNote(noteData);
        });

        console.log("All resolutions loaded:", data.length);

    }


    // =====================================
    // 13. ADD NEW RESOLUTION
    // =====================================

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        const name = userNameInput.value.trim();

        const resolution = resolutionInput.value.trim();

        const noteColor = selectedColor;


        if (!name || !resolution) {

            alert("Please fill in all the fields!");

            return;
        }


        // Create temporary note for measuring
        const tempNote = document.createElement("article");

        tempNote.classList.add("note");

        tempNote.style.position = "absolute";
        tempNote.style.visibility = "hidden";
        tempNote.style.transform = "none";
        tempNote.style.backgroundColor = noteColor;

        const tempText = document.createElement("p");

        tempText.classList.add("note-text");
        tempText.textContent = resolution;

        tempNote.appendChild(tempText);

        notes.appendChild(tempNote);

        const position = getRandomPosition(tempNote);

        tempNote.remove();


        // Prepare database data
        const newResolution = {

            name: name,

            resolution: resolution,

            note_color: noteColor,

            x_position: position.x,

            y_position: position.y,

            rotation: getRandomRotation()

        };


        console.log("Adding resolution:", newResolution);


        // Insert into Supabase
        const { data, error } = await supabaseClient
            .from("resolutions")
            .insert([newResolution])
            .select()
            .single();


        if (error) {

            console.error("Error adding resolution:", error);

            alert("Could not post resolution: " + error.message);

            return;
        }


        // Create note on screen
        createNote(data);

        console.log("Resolution added successfully!");


        // Close modal and reset
        closeModal();

    });


    // =====================================
    // 14. INITIALIZE BOARD
    // =====================================

    resetColor();

    loadNotes();

});
