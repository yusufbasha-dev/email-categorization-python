let emails = [];

let stats = {
    OTP: 0,
    Banking: 0,
    Security: 0,
    Work: 0,
    Education: 0,
    Travel: 0,
    Promotion: 0,
    Personal: 0,
    Spam: 0
};

let currentFilter = "All";

function predictEmail() {
    const text = document.getElementById("emailText").value.trim();

    if (!text) {
        alert("Please enter email text");
        return;
    }

    fetch("/predict", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: "email=" + encodeURIComponent(text)
    })
    .then(res => res.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
            return;
        }

        addEmail(data);
        document.getElementById("emailText").value = "";
    })
    .catch(err => {
        console.error(err);
        alert("Something went wrong while categorizing email.");
    });
}

function uploadFile() {
    const fileInput = document.getElementById("fileUpload");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please choose a CSV or TXT file");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    fetch("/upload", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
            return;
        }

        data.forEach(item => addEmail(item));
        fileInput.value = "";
    })
    .catch(err => {
        console.error(err);
        alert("File upload failed.");
    });
}

function addEmail(data) {
    emails.unshift(data);

    if (stats[data.category] !== undefined) {
        stats[data.category]++;
    }

    renderEmails();
    updateCounters();
}

function deleteEmail(index) {
    const removed = emails.splice(index, 1)[0];

    if (removed && stats[removed.category] !== undefined && stats[removed.category] > 0) {
        stats[removed.category]--;
    }

    renderEmails();
    updateCounters();
}

function filterEmails(category) {
    currentFilter = category;
    renderEmails();
}

function searchEmail() {
    renderEmails();
}

function setActive(selectedItem) {
    const allItems = document.querySelectorAll(".menuItem");
    allItems.forEach(item => item.classList.remove("active"));
    selectedItem.classList.add("active");
}

function updateCounters() {
    document.getElementById("allCount").innerText = emails.length;
    document.getElementById("otpCount").innerText = stats.OTP;
    document.getElementById("bankCount").innerText = stats.Banking;
    document.getElementById("secCount").innerText = stats.Security;
    document.getElementById("workCount").innerText = stats.Work;
    document.getElementById("eduCount").innerText = stats.Education;
    document.getElementById("travelCount").innerText = stats.Travel;
    document.getElementById("promoCount").innerText = stats.Promotion;
    document.getElementById("personalCount").innerText = stats.Personal;
    document.getElementById("spamCount").innerText = stats.Spam;
}

function renderEmails() {
    const emailList = document.getElementById("emailList");
    const searchValue = document.getElementById("searchBox").value.toLowerCase().trim();

    emailList.innerHTML = "";

    const filteredEmails = emails.filter(email => {
        const matchesCategory = currentFilter === "All" || email.category === currentFilter;
        const matchesSearch = email.text.toLowerCase().includes(searchValue) || email.category.toLowerCase().includes(searchValue);
        return matchesCategory && matchesSearch;
    });

    document.getElementById("visibleCount").innerText = `${filteredEmails.length} emails`;

    if (filteredEmails.length === 0) {
        emailList.innerHTML = `<div class="emptyState">No emails found</div>`;
        return;
    }

    filteredEmails.forEach((email, filteredIndex) => {
        const realIndex = emails.indexOf(email);

        const card = document.createElement("div");
        card.className = "emailCard";

        card.innerHTML = `
            <div class="emailContent">
                <div class="emailText">${escapeHtml(email.text)}</div>
                <span class="badge ${email.category}">${email.category}</span>
            </div>
            <button class="deleteBtn" onclick="deleteEmail(${realIndex})">Delete</button>
        `;

        emailList.appendChild(card);
    });
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.innerText = text;
    return div.innerHTML;
}

updateCounters();
renderEmails();
