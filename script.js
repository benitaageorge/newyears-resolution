
document.addEventListener("DOMContentLoaded", () => {

    const addBtn = document.getElementById("addBtn");
    const modal = document.getElementById("resolutionModal");
    const cancelBtn = document.getElementById("cancelBtn");
    const form = document.getElementById("resolutionForm");
    const notes = document.getElementById("notes");

    console.log("JavaScript loaded!");

    // Open popup
    addBtn.addEventListener("click", () => {
        modal.classList.add("active");
    });

    // Close popup
    cancelBtn.addEventListener("click", () => {
        modal.classList.remove("active");
        form.reset();
    });

    // Make a sticky note draggable
    function makeDraggable(note) {

        let offsetX = 0;
        let offsetY = 0;

        note.addEventListener("pointerdown", (event) => {

            if (event.button !== 0) return;

            event.preventDefault();

            const rect = note.getBoundingClientRect();

            offsetX = event.clientX - rect.left;
            offsetY = event.clientY - rect.top;

            note.classList.add("dragging");

            note.setPointerCapture(event.pointerId);
        });

        note.addEventListener("pointermove", (event) => {

            if (!note.classList.contains("dragging")) return;

            const boardRect = notes.getBoundingClientRect();

            let x = event.clientX - boardRect.left - offsetX;
            let y = event.clientY - boardRect.top - offsetY;

            // Keep the note within the board horizontally
            x = Math.max(0, Math.min(
                x,
                notes.clientWidth - note.offsetWidth
            ));

            y = Math.max(0, y);

            note.style.left = x + "px";
            note.style.top = y + "px";

        });

        note.addEventListener("pointerup", () => {
            note.classList.remove("dragging");
        });

        note.addEventListener("pointercancel", () => {
            note.classList.remove("dragging");
        });
    }
    
    // Submit resolution
    form.addEventListener("submit", (event) => {

        event.preventDefault();

        console.log("Pin button clicked!");

        const name = document.getElementById("userName").value.trim();
        const resolution = document.getElementById("resolutionText").value.trim();

        const noteColor = document.getElementById("noteColor").value;
        const nameColor = document.getElementById("nameColor").value;

        if (!name || !resolution) {
            alert("Please enter your name and resolution!");
            return;
        }

        // Create note
        const note = document.createElement("article");
        note.classList.add("note");
        note.style.backgroundColor = noteColor;

        // Create name label
        const nameTag = document.createElement("div");
        nameTag.classList.add("name-tag");
        nameTag.style.backgroundColor = nameColor;
        nameTag.textContent = name;

        // Create resolution text
        const noteText = document.createElement("p");
        noteText.textContent = resolution;
        // Create posting date
        const postDate = document.createElement("span");
        postDate.classList.add("post-date");

        const today = new Date();

        postDate.textContent = today.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

        // Add elements
        // Add elements
        note.appendChild(nameTag);
        note.appendChild(noteText);
        note.appendChild(postDate);

        // Display on board
        // Display note on board
        notes.appendChild(note);

        // Give each new note an initial position
        const noteCount = notes.children.length - 1;

        const startX = 15 + (noteCount % 5) * 165;
        const startY = 5 + Math.floor(noteCount / 5) * 140;
        note.style.left = `${startX}px`;
        note.style.top = `${startY}px`;

        // Allow user to drag the note
        makeDraggable(note);

        // Close and reset
        modal.classList.remove("active");
        form.reset();

        console.log("Resolution successfully added!");

    });

});
// Automatically update current date

function updateDate() {

    const dateElement = document.getElementById("currentDate");

    const today = new Date();

    const options = {
        day: "numeric",
        month: "long",
        year: "numeric"
    };

    dateElement.textContent = today.toLocaleDateString(
        "en-IN",
        options
    );
}

// Update date when website opens
updateDate();

// Check date every minute
setInterval(updateDate, 60000);