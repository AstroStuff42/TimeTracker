const cardContainer = document.getElementById("card-container");
const addCardBtn = document.getElementById("add-card-btn");

const modalOverlay = document.getElementById("modal-overlay");
const modalCancelBtn = document.getElementById("modal-cancel-btn");
const modalSaveBtn = document.getElementById("modal-save-btn");
const inputTitle = document.getElementById("input-title");
const inputHours = document.getElementById("input-hours");

const hoursModalOverlay = document.getElementById("hours-modal-overlay")
const hoursModalCancelBtn = document.getElementById("hours-modal-cancel-btn")
const hoursModalSaveBtn = document.getElementById("hours-modal-save-btn")
const inputHoursDelta = document.getElementById("input-hours-delta")

const optionsModalOverlay = document.getElementById("options-modal-overlay")
const optionsCancelBtn = document.getElementById("options-cancel-btn")
const saveTargetBtn = document.getElementById("save-target-btn")
const deleteCardBtn = document.getElementById("delete-card-btn")
const inputNewTarget = document.getElementById("input-new-target")

const inputNewTitle = document.getElementById("input-new-title")

function openOptionsModal(card) {
  cardBeingEdited = card
  inputNewTitle.value = card.title
  inputNewTarget.value = card.targetHours
  optionsModalOverlay.classList.remove("hidden")
}

saveTargetBtn.addEventListener("click", () => {
  const newTitle = inputNewTitle.value.trim()
  const newTarget = Number(inputNewTarget.value)
  if (!cardBeingEdited || !newTitle || isNaN(newTarget) || newTarget <= 0) return

  cardBeingEdited.title = newTitle
  cardBeingEdited.targetHours = newTarget

  const cardDiv = document.getElementById(`card-${cardBeingEdited.id}`)
  cardDiv.querySelector("h2").textContent = newTitle

  updateCardDisplay(cardBeingEdited)
  saveCards()
  closeOptionsModal()
})

function closeOptionsModal() {
  optionsModalOverlay.classList.add("hidden")
  cardBeingEdited = null
}

optionsCancelBtn.addEventListener("click", closeOptionsModal)

saveTargetBtn.addEventListener("click", () => {
  const newTarget = Number(inputNewTarget.value)
  if (!cardBeingEdited || isNaN(newTarget) || newTarget <= 0) return

  cardBeingEdited.targetHours = newTarget
  updateCardDisplay(cardBeingEdited)
  saveCards()
  closeOptionsModal()
})

deleteCardBtn.addEventListener("click", () => {
  if (!cardBeingEdited) return
  const confirmed = confirm(`Delete "${cardBeingEdited.title}"?`)
  if (!confirmed) return

  cards = cards.filter(c => c.id !== cardBeingEdited.id)
  document.getElementById(`card-${cardBeingEdited.id}`).remove()
  saveCards()
  closeOptionsModal()
})

let cardBeingEdited = null

function openHoursModal(card) {
  cardBeingEdited = card
  hoursModalOverlay.classList.remove("hidden")
  inputHoursDelta.value = 1
  inputHoursDelta.focus()
}

function closeHoursModal() {
  hoursModalOverlay.classList.add("hidden")
  cardBeingEdited = null
}

hoursModalCancelBtn.addEventListener("click", closeHoursModal)

hoursModalSaveBtn.addEventListener("click", () => {
  const delta = Number(inputHoursDelta.value)
  if (!cardBeingEdited || isNaN(delta) || delta === 0) return

  cardBeingEdited.currentHours += delta
  if (cardBeingEdited.currentHours < 0) cardBeingEdited.currentHours = 0

  updateCardDisplay(cardBeingEdited)
  saveCards()
  closeHoursModal()
})

let cards = []

let btnId = 1
let hoursId = 100

loadCards()

function openModal() {
  modalOverlay.classList.remove("hidden");
  inputTitle.focus();
}

function closeModal() {
  modalOverlay.classList.add("hidden");
  inputTitle.value = "";
  inputHours.value = 50;
}

function saveCards() {
  localStorage.setItem("cards", JSON.stringify(cards))
}

function loadCards() {
  const saved = localStorage.getItem("cards")
  if (saved) {
    cards = JSON.parse(saved)
    cards.forEach(card => renderCard(card))

    if (cards.length > 0) {
      btnId = Math.max(...cards.map(c => c.id)) + 1
      hoursId = Math.max(...cards.map(c => c.hoursId)) + 1
    }
  }
}

function renderCard(card) {

    cardContainer.insertAdjacentHTML('beforeend', `
  <div class="card" id="card-${card.id}">
  <button class="options-btn" id="options-${card.id}">⋮</button>
    <h2>${card.title}</h2>
    <p id="${card.hoursId}">${card.currentHours}/ ${card.targetHours} hours</p>
    <div class="progress-bar-bg">
      <div class="progress-bar-fill" style="width: 0%"></div>
    </div>
    <button id="${card.id}" class="btn">Add hours</button>
  </div>
`)
    updateCardDisplay(card)

    document.getElementById(card.id).addEventListener("click", () => {
    openHoursModal(card)
  })

    document.getElementById(`options-${card.id}`).addEventListener("click", () => {
    openOptionsModal(card)
  })
}

function updateCardDisplay(card) {
    const cardText = document.getElementById(card.hoursId)
    cardText.textContent = `${card.currentHours} / ${card.targetHours} hours`

    const cardDiv = document.getElementById(`card-${card.id}`)
    const fillBar = cardDiv.querySelector(".progress-bar-fill")
    const percent = Math.min((card.currentHours / card.targetHours) * 100, 100)
    fillBar.style.width = `${percent}%`
}

function addCard(title, targetHours) {

    const thisHoursId = hoursId
    const thisBtnId = btnId

    const newCard = {
        id: thisBtnId,
        hoursId: thisHoursId,
        title: title,
        currentHours: 0,
        targetHours: targetHours
    }
    cards.push(newCard)
    saveCards()

  renderCard(newCard)

  btnId += 1
  hoursId += 1
}

addCardBtn.addEventListener("click", openModal);
modalCancelBtn.addEventListener("click", closeModal);

modalSaveBtn.addEventListener("click", () => {
  const title = inputTitle.value.trim();
  const hours = Number(inputHours.value);

  if (!title || hours <= 0) return; // basic validation

  addCard(title, hours);
  closeModal();
});