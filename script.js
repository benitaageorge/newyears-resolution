
document.addEventListener("DOMContentLoaded", () => {

    const addBtn = document.getElementById("addBtn");
    const modal = document.getElementById("resolutionModal");
    const cancelBtn = document.getElementById("cancelBtn");
    const form = document.getElementById("resolutionForm");
    const notes = document.getElementById("notes");

    let highestZ = 10;


    // =====================================
    // 1. AUTOMATIC CURRENT DATE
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


    // =====================================
    // 2. OPEN AND CLOSE POPUP
    // =====================================

    addBtn.addEventListener("click", () => {

        modal.classList.add("active");

    });


    cancelBtn.addEventListener("click", () => {

        modal.classList.remove("active");
        form.reset();

    });


    // =====================================
    // 3. RANDOM ROTATION FOR EACH NOTE
    // =====================================

    function getRandomRotation() {

        // Random angle between -15 and +15 degrees
        return Math.random() * 30 - 15;

    }


    // =====================================
    // 4. RANDOM INITIAL POSITION
    // =====================================

    function getRandomPosition(note) {

        const board = document.querySelector(".board");

        const maxX = Math.max(
            0,
            board.clientWidth - note.offsetWidth
        );

        const maxY = Math.max(
            0,
            board.clientHeight - note.offsetHeight
        );

        return {
            x: Math.random() * maxX,
            y: Math.random() * maxY
        };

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

            // Bring selected note to the front
            highestZ++;
            note.style.zIndex = highestZ;

            note.classList.add("dragging");

            note.setPointerCapture(event.pointerId);

        });


        note.addEventListener("pointermove", (event) => {

            if (!note.classList.contains("dragging")) return;

            const boardRect = document
                .querySelector(".board")
                .getBoundingClientRect();

            let x = event.clientX - boardRect.left - offsetX;
            let y = event.clientY - boardRect.top - offsetY;

            // Keep note within board boundaries
            x = Math.max(
                0,
                Math.min(x, boardRect.width - note.offsetWidth)
            );

            y = Math.max(
                0,
                Math.min(y, boardRect.height - note.offsetHeight)
            );

            // Only change position.
            // Do NOT change transform here.
            note.style.left = `${x}px`;
            note.style.top = `${y}px`;

        });


        note.addEventListener("pointerup", () => {

            note.classList.remove("dragging");

        });


        note.addEventListener("pointercancel", () => {

            note.classList.remove("dragging");

        });

    }


    // =====================================
    // 6. CREATE RESOLUTION NOTE
    // =====================================

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        const name = document
            .getElementById("userName")
            .value.trim();

        const resolution = document
            .getElementById("resolutionText")
            .value.trim();

        const noteColor = document
            .getElementById("noteColor")
            .value;



        if (!name || !resolution) {

            alert("Please enter your name and resolution!");
            return;

        }


        // Create note
        const note = document.createElement("article");

        note.classList.add("note");

        note.style.backgroundColor = noteColor;


        // =====================================
        // 7. ASSIGN A NEW RANDOM ROTATION
        // =====================================

        const rotation = getRandomRotation();

        note.style.transform = `rotate(${rotation}deg)`;


        // =====================================
        // 8. CREATE STAR
        // =====================================

        // CREATE STAR

        const star = document.createElement("span");

        star.classList.add("note-star");

        star.textContent = "★";

        // Fixed golden yellow colour
        star.style.color = "#FFD700";

        star.style.webkitTextFillColor = "#FFD700";
        // CREATE PERSON'S NAME LABEL

        const author = document.createElement("span");

        author.classList.add("note-author");

        author.textContent = name;
        // =====================================
        // 9. CREATE RESOLUTION TEXT
        // =====================================

        const noteText = document.createElement("p");

        noteText.classList.add("note-text");

        noteText.textContent = resolution;


        // =====================================
        // 10. CREATE POSTING DATE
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
        // 11. ADD ELEMENTS TO NOTE
        // =====================================

        note.appendChild(star);
        note.appendChild(author);
        note.appendChild(noteText);
        note.appendChild(postDate);


        // =====================================
        // 12. ADD NOTE TO BOARD
        // =====================================

        notes.appendChild(note);

        // Give each note a random starting position
        const position = getRandomPosition(note);

        note.style.left = `${position.x}px`;
        note.style.top = `${position.y}px`;


        // Set stacking order
        highestZ++;

        note.style.zIndex = highestZ;


        // Make note draggable
        makeDraggable(note);


        // =====================================
        // 13. CLOSE AND RESET FORM
        // =====================================

        modal.classList.remove("active");

        form.reset();

        console.log("Resolution successfully pinned!");

    });

});
