
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. GET HTML ELEMENTS
    // =====================================

    const addBtn = document.getElementById("addBtn");
    const modal = document.getElementById("resolutionModal");
    const cancelBtn = document.getElementById("cancelBtn");
    const form = document.getElementById("resolutionForm");

    const notes = document.getElementById("notes");
    const board = document.querySelector(".board");


    // =====================================
    // 2. OPEN AND CLOSE MODAL
    // =====================================

    addBtn.addEventListener("click", () => {
        modal.classList.add("active");
    });

    cancelBtn.addEventListener("click", () => {
        modal.classList.remove("active");
        form.reset();
    });

    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            modal.classList.remove("active");
            form.reset();
        }
    });


    // =====================================
    // 3. RANDOM NOTE ROTATION
    // =====================================

    function randomTilt() {

        const angle = Math.random() * 12 - 6;

        return `${angle}deg`;

    }


    // =====================================
    // 4. RANDOM NOTE POSITION
    // =====================================

    function randomPosition(note) {

        const maxX = Math.max(
            0,
            board.clientWidth - note.offsetWidth - 20
        );

        const maxY = Math.max(
            200,
            window.innerHeight - note.offsetHeight - 30
        );

        const x = 20 + Math.random() * Math.max(0, maxX - 20);

        const y = 200 + Math.random() * Math.max(0, maxY - 200);

        note.style.left = `${x}px`;
        note.style.top = `${y}px`;

    }


    // =====================================
    // 5. MAKE NOTES DRAGGABLE
    // =====================================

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

            note.style.zIndex = 1000;

            note.setPointerCapture(event.pointerId);

        });


        note.addEventListener("pointermove", (event) => {

            if (!note.classList.contains("dragging")) return;

            const boardRect = board.getBoundingClientRect();

            let x = event.clientX - boardRect.left - offsetX;

            let y = event.clientY - boardRect.top - offsetY;

            // Prevent moving outside left/right edges

            x = Math.max(
                0,
                Math.min(x, board.clientWidth - note.offsetWidth)
            );

            // Allow movement vertically

            y = Math.max(0, y);

            note.style.left = `${x}px`;
            note.style.top = `${y}px`;

            // Extend board if note is moved below viewport

            const requiredHeight = y + note.offsetHeight + 80;

            if (requiredHeight > board.offsetHeight) {
                board.style.minHeight = `${requiredHeight}px`;
            }

        });


        function stopDragging() {

            note.classList.remove("dragging");

            note.style.zIndex = 2;

        }

        note.addEventListener("pointerup", stopDragging);

        note.addEventListener("pointercancel", stopDragging);

    }


    // =====================================
    // 6. CREATE A RESOLUTION
    // =====================================

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        const name = document.getElementById("userName")
            .value.trim();

        const resolution = document.getElementById("resolutionText")
            .value.trim();

        const noteColor = document.getElementById("noteColor").value;

        const starColor = document.getElementById("starColor").value;


        if (!name || !resolution) {

            alert("Please enter your name and resolution!");

            return;

        }


        // =====================================
        // 7. CREATE NOTE
        // =====================================

        const note = document.createElement("article");

        note.classList.add("note");

        note.style.backgroundColor = noteColor;

        note.style.setProperty("--tilt", randomTilt());


        // =====================================
        // 8. CREATE STAR
        // =====================================

        const star = document.createElement("span");

        star.classList.add("note-star");

        star.textContent = "★";

        star.style.color = starColor;

        star.setAttribute("aria-hidden", "true");


        // =====================================
        // 9. CREATE NAME LABEL
        // =====================================

        const nameTag = document.createElement("div");

        nameTag.classList.add("name-tag");

        nameTag.textContent = name;


        // =====================================
        // 10. CREATE RESOLUTION TEXT
        // =====================================

        const noteText = document.createElement("p");

        noteText.textContent = resolution;


        // =====================================
        // 11. ADD POSTING DATE
        // =====================================

        const postDate = document.createElement("span");

        postDate.classList.add("post-date");

        const today = new Date();

        postDate.textContent = today.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });


        // =====================================
        // 12. ADD EVERYTHING TO NOTE
        // =====================================

        note.appendChild(star);

        note.appendChild(nameTag);

        note.appendChild(noteText);

        note.appendChild(postDate);


        // =====================================
        // 13. DISPLAY NOTE ON BOARD
        // =====================================

        notes.appendChild(note);

        randomPosition(note);


        // =====================================
        // 14. ENABLE DRAG AND DROP
        // =====================================

        makeDraggable(note);


        // =====================================
        // 15. CLOSE AND RESET FORM
        // =====================================

        modal.classList.remove("active");

        form.reset();

        console.log("Resolution successfully pinned!");

    });


    // =====================================
    // 16. AUTOMATIC CURRENT DATE
    // =====================================

    function updateDate() {

        const dateElement = document.getElementById("currentDate");

        const today = new Date();

        dateElement.textContent = today.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    }

    updateDate();

    setInterval(updateDate, 60000);

});

