let leadArray = [];
const inputField = document.getElementById("inputField");
const saveLead = document.getElementById("saveButton");
const tabSaveLead = document.getElementById("tabSaveButton");
const dltField = document.getElementById("dltField");
const dltLeads = document.getElementById("dltButton");
const dltAllLeads = document.getElementById("dltAllButton");
let unOrdList = document.getElementById("unOrdListofLeads");

function saveLeads() {
  localStorage.setItem("leadArray", JSON.stringify(leadArray));
}

function addLead(url) {
  leadArray.push({ url, note: "" });
  saveLeads();
  render(leadArray);
}

const leadsFromLocal = JSON.parse(localStorage.getItem("leadArray"));

if (leadsFromLocal) {
  // Normalize legacy string entries into { url, note } objects
  leadArray = leadsFromLocal.map((lead) =>
    typeof lead === "string" ? { url: lead, note: "" } : lead,
  );
  render(leadArray);
}

tabSaveLead.addEventListener("click", function () {
  // Fetching Tab URL from Chrome
  // Source - https://stackoverflow.com/a/17826527

  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    console.log(tabs);
    // since only one tab should be active and in the current window at once
    // the return variable should only have one entry
    // The chrome.tabs API works only in the context of Chrome extension
    // so browser console shows an error
    addLead(tabs[0].url);
  });
});

function render(leads) {
  let listItems = "";
  for (let i = 0; i < leads.length; i++) {
    listItems += `
    <div class = "leadItems">
      <li class="leadItem">
          Lead ${i + 1}:
          <a target = "_blank" href = "${leads[i].url}">
              ${leads[i].url}
          </a>
      </li>
      <textarea class = "leadNote" data-index = "${i}" rows = "2" cols = "50" placeholder = "Enter notes about the Lead"></textarea>
    </div>`;
  }

  unOrdList.innerHTML = listItems;

  // Populate textarea values via DOM property so special characters do not break HTML
  const noteFields = unOrdList.querySelectorAll(".leadNote");
  noteFields.forEach((textarea, index) => {
    textarea.value = leads[index].note || "";
  });
}

unOrdList.addEventListener("input", function (event) {
  if (event.target.classList.contains("leadNote")) {
    const index = Number(event.target.dataset.index);
    if (leadArray[index]) {
      leadArray[index].note = event.target.value;
      saveLeads();
    }
  }
});

saveLead.addEventListener("click", function () {
  addLead(inputField.value);
  inputField.value = "";
});

inputField.addEventListener("keydown", (event) => {
  if (inputField.value != "") {
    if (event.key === "Enter") {
      addLead(inputField.value);
      inputField.value = "";
    }
  }
});

dltLeads.addEventListener("click", function () {
  const index = dltField.value - 1;
  if (index !== -1) {
    leadArray.splice(index, 1);
  }
  saveLeads();
  render(leadArray);
  dltField.value = "";

  dltLeads.disabled = true;
  setTimeout(() => {
    dltLeads.disabled = false;
  }, 3000);
});

dltAllLeads.addEventListener("dblclick", function () {
  localStorage.clear();
  leadArray = [];
  render(leadArray);
});
