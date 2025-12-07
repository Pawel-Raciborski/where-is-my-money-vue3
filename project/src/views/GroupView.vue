<template>
  <div class="group-view" v-if="group">
    <div class="header">
      <div class="header-content">
        <h1>{{ group.name }}</h1>
        <p class="participants-count">{{ group.participants.length }} uczestników · {{ group.expenses.length }} wydatek<span v-if="group.expenses.length !== 1">ów</span></p>
      </div>
      <button class="btn-share" @click="showShareModal = true">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M15 13.5L9 10L15 6.5M5 13.5L9 10L5 6.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        Udostępnij
      </button>
    </div>

    <div class="container">
      <div class="summary-cards">
        <div class="summary-card">
          <div class="summary-label">Suma wydatków</div>
          <div class="summary-value">{{ totalExpenses.toFixed(2) }} zł</div>
        </div>
        <div class="summary-card">
          <div class="summary-label">Do rozliczenia</div>
          <div class="summary-value">{{ balance.settlements.length }} transakcj<span v-if="balance.settlements.length !== 1">i</span><span v-else>a</span></div>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <h2>👥 Uczestnicy</h2>
          <button class="btn-add" @click="showAddParticipant = true">Dodaj</button>
        </div>

        <div class="participants-list">
          <div v-for="participant in group.participants" :key="participant" class="participant-chip">
            {{ participant }}
          </div>
        </div>
      </div>

      <div class="section" v-if="balance.settlements.length > 0">
        <div class="section-header">
          <h2>📊 Bilans</h2>
          <button class="btn-text" @click="showFullBalance = !showFullBalance">
            {{ showFullBalance ? 'Ukryj' : 'Zobacz pełny' }}
          </button>
        </div>

        <div class="balance-card">
          <div v-for="settlement in balance.settlements" :key="`${settlement.from}-${settlement.to}`" class="settlement">
            <span class="settlement-from">{{ settlement.from }}</span>
            <span class="settlement-arrow">→</span>
            <span class="settlement-to">{{ settlement.to }}</span>
            <span class="settlement-amount">{{ settlement.amount.toFixed(2) }} zł</span>
          </div>
        </div>

        <div v-if="showFullBalance" class="balance-details">
          <h3>Bilans uczestników</h3>
          <div v-for="[person, amount] in Object.entries(balance.balances)" :key="person" class="balance-item">
            <span>{{ person }}</span>
            <span :class="amount > 0 ? 'positive' : amount < 0 ? 'negative' : 'neutral'">
              {{ amount > 0 ? '+' : '' }}{{ amount.toFixed(2) }} zł
            </span>
          </div>
          <p class="balance-note">
            Wartości dodatnie oznaczają, że osoba powinna otrzymać zwrot. Wartości ujemne oznaczają, że osoba ma do zwrócenia.
          </p>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <h2>💳 Wydatki</h2>
          <button class="btn-primary" @click="showAddExpense = true">Dodaj wydatek</button>
        </div>

        <div v-if="group.expenses.length === 0" class="empty-state">
          <p>Brak wydatków. Dodaj pierwszy wydatek, aby rozpocząć rozliczenie.</p>
        </div>

        <div v-else class="expenses-list">
          <div v-for="expense in sortedExpenses" :key="expense.id" class="expense-card">
            <div class="expense-header">
              <h3>{{ expense.title }}</h3>
              <button class="btn-delete" @click="confirmDelete(expense.id)" title="Usuń">×</button>
            </div>
            <div class="expense-amount">{{ parseFloat(expense.amount).toFixed(2) }} zł</div>
            <div class="expense-meta">
              <div class="expense-payer">Zapłacił: <strong>{{ expense.payer }}</strong></div>
              <div class="expense-participants">
                Uczestnicy ({{ expense.participants.length }}):
                <div class="participants-chips">
                  <span v-for="p in expense.participants" :key="p" class="mini-chip">{{ p }}</span>
                </div>
              </div>
            </div>
            <div class="expense-date">Dodane przez: {{ expense.payer }}</div>
          </div>
        </div>
      </div>

      <div class="danger-zone">
        <button class="btn-danger" @click="showResetModal = true">
          Zresetuj rozliczenie
        </button>
      </div>
    </div>

    <div v-if="showShareModal" class="modal" @click.self="showShareModal = false">
      <div class="modal-content">
        <button class="close-btn" @click="showShareModal = false">×</button>
        <h2>Udostępnij grupę</h2>
        <p>Skopiuj poniższy link i wyślij go osobom, które mają dołączyć do grupy.</p>

        <div class="link-box">
          <input :value="shareableLink" readonly>
          <button @click="copyLink" class="btn-secondary">
            {{ copied ? 'Skopiowano!' : 'Kopiuj' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="showAddParticipant" class="modal" @click.self="showAddParticipant = false">
      <div class="modal-content">
        <button class="close-btn" @click="showAddParticipant = false">×</button>
        <h2>Dodaj uczestnika</h2>

        <form @submit.prevent="addParticipant">
          <div class="form-group">
            <label>Imię uczestnika</label>
            <input v-model="newParticipantName" type="text" placeholder="np. Tomek" required>
          </div>
          <button type="submit" class="btn-primary btn-full">Dodaj</button>
        </form>
      </div>
    </div>

    <div v-if="showAddExpense" class="modal" @click.self="closeExpenseModal">
      <div class="modal-content">
        <button class="close-btn" @click="closeExpenseModal">×</button>
        <h2>Dodaj wydatek</h2>

        <form @submit.prevent="addExpense">
          <div class="form-group">
            <label>Nazwa wydatku</label>
            <input v-model="newExpense.title" type="text" placeholder="np. Zakupy spożywcze" required>
          </div>

          <div class="form-group">
            <label>Kwota (zł)</label>
            <input v-model="newExpense.amount" type="number" step="0.01" min="0" placeholder="0.00" required>
          </div>

          <div class="form-group">
            <label>Kto zapłacił?</label>
            <select v-model="newExpense.payer" required>
              <option value="">Wybierz osobę</option>
              <option v-for="p in group.participants" :key="p" :value="p">{{ p }}</option>
            </select>
          </div>

          <div class="form-group">
            <label>Uczestnicy wydatku</label>
            <div class="checkbox-group">
              <label v-for="p in group.participants" :key="p" class="checkbox-label">
                <input type="checkbox" :value="p" v-model="newExpense.participants">
                {{ p }}
              </label>
            </div>
            <button type="button" class="btn-text-small" @click="toggleAllParticipants">
              {{ newExpense.participants.length === group.participants.length ? 'Odznacz wszystkich' : 'Zaznacz wszystkich' }}
            </button>
          </div>

          <button type="submit" class="btn-primary btn-full" :disabled="newExpense.participants.length === 0">
            Zapisz wydatek
          </button>
        </form>
      </div>
    </div>

    <div v-if="showResetModal" class="modal" @click.self="showResetModal = false">
      <div class="modal-content">
        <button class="close-btn" @click="showResetModal = false">×</button>
        <h2>Zresetować rozliczenie?</h2>
        <p>Czy na pewno chcesz usunąć wszystkie wydatki? Ta operacja jest nieodwracalna.</p>

        <div class="modal-actions">
          <button class="btn-secondary" @click="showResetModal = false">Anuluj</button>
          <button class="btn-danger" @click="resetGroup">Tak, zresetuj</button>
        </div>
      </div>
    </div>

    <div v-if="expenseToDelete" class="modal" @click.self="expenseToDelete = null">
      <div class="modal-content">
        <button class="close-btn" @click="expenseToDelete = null">×</button>
        <h2>Usunąć wydatek?</h2>
        <p>Czy na pewno chcesz usunąć ten wydatek?</p>

        <div class="modal-actions">
          <button class="btn-secondary" @click="expenseToDelete = null">Anuluj</button>
          <button class="btn-danger" @click="deleteExpense">Usuń</button>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="not-found">
    <h1>Grupa nie znaleziona</h1>
    <p>Ta grupa nie istnieje lub została usunięta.</p>
    <router-link to="/" class="btn-primary">Wróć do strony głównej</router-link>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGroupsStore } from '../stores/useGroupsStore'

const route = useRoute()
const router = useRouter()
const store = useGroupsStore()

const groupId = route.params.groupId
const group = ref(null)
const balance = ref({ balances: {}, settlements: [] })

const showShareModal = ref(false)
const showAddParticipant = ref(false)
const showAddExpense = ref(false)
const showResetModal = ref(false)
const showFullBalance = ref(false)
const copied = ref(false)
const expenseToDelete = ref(null)

const newParticipantName = ref('')
const newExpense = ref({
  title: '',
  amount: '',
  payer: '',
  participants: []
})

const shareableLink = computed(() => `${window.location.origin}/group/${groupId}`)

const totalExpenses = computed(() => {
  if (!group.value) return 0
  return group.value.expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0)
})

const sortedExpenses = computed(() => {
  if (!group.value) return []
  return [...group.value.expenses].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
})

onMounted(async () => {
  await loadGroup()
})

async function loadGroup() {
  group.value = await store.getGroup(groupId)
  if (group.value) {
    calculateBalance()
  }
}

function calculateBalance() {
  balance.value = store.calculateBalance(group.value)
}

function copyLink() {
  navigator.clipboard.writeText(shareableLink.value)
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
}

async function addParticipant() {
  if (!newParticipantName.value) return

  const trimmedName = newParticipantName.value.trim()
  if (group.value.participants.includes(trimmedName)) {
    alert('Uczestnik o tym imieniu już istnieje')
    return
  }

  await store.addParticipant(groupId, trimmedName)
  newParticipantName.value = ''
  showAddParticipant.value = false
  await loadGroup()
}

async function addExpense() {
  if (!newExpense.value.title || !newExpense.value.amount || !newExpense.value.payer || newExpense.value.participants.length === 0) {
    return
  }

  try {
    await store.addExpense(groupId, {
      title: newExpense.value.title,
      amount: newExpense.value.amount,
      payer: newExpense.value.payer,
      participants: [...newExpense.value.participants]
    })

    closeExpenseModal()
    await loadGroup()
  } catch (error) {
    alert('Nie udało się dodać wydatku. Spróbuj ponownie.')
  }
}

function closeExpenseModal() {
  showAddExpense.value = false
  newExpense.value = {
    title: '',
    amount: '',
    payer: '',
    participants: []
  }
}

function toggleAllParticipants() {
  if (newExpense.value.participants.length === group.value.participants.length) {
    newExpense.value.participants = []
  } else {
    newExpense.value.participants = [...group.value.participants]
  }
}

function confirmDelete(expenseId) {
  expenseToDelete.value = expenseId
}

async function deleteExpense() {
  if (expenseToDelete.value) {
    await store.deleteExpense(groupId, expenseToDelete.value)
    expenseToDelete.value = null
    await loadGroup()
  }
}

async function resetGroup() {
  await store.resetGroup(groupId)
  showResetModal.value = false
  await loadGroup()
}
</script>

<style scoped>
.group-view {
  min-height: 100vh;
  background: linear-gradient(135deg, #e8f5f3 0%, #dbeef7 100%);
  padding-bottom: 3rem;
}

.header {
  background: white;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.header-content h1 {
  color: #1a3a3a;
  font-size: 1.8rem;
  margin: 0;
}

.participants-count {
  color: #6a7a7a;
  font-size: 0.9rem;
  margin: 0.25rem 0 0 0;
}

.btn-share {
  background: linear-gradient(135deg, #22D3B5 0%, #1E9FD8 100%);
  color: white;
  border: none;
  padding: 0.7rem 1.2rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: transform 0.2s;
  white-space: nowrap;
}

.btn-share:hover {
  transform: translateY(-2px);
}

.container {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.summary-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.summary-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.summary-label {
  color: #6a7a7a;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.summary-value {
  color: #1a3a3a;
  font-size: 1.8rem;
  font-weight: 700;
}

.section {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  margin-bottom: 1.5rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.section-header h2 {
  color: #1a3a3a;
  font-size: 1.3rem;
  margin: 0;
}

.btn-add {
  background: white;
  color: #22D3B5;
  border: 2px solid #22D3B5;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-add:hover {
  background: #22D3B5;
  color: white;
}

.btn-text {
  background: none;
  border: none;
  color: #1E9FD8;
  font-weight: 600;
  cursor: pointer;
  padding: 0.5rem;
}

.btn-text-small {
  background: none;
  border: none;
  color: #1E9FD8;
  font-size: 0.85rem;
  cursor: pointer;
  padding: 0.25rem 0;
  margin-top: 0.5rem;
}

.participants-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.participant-chip {
  background: linear-gradient(135deg, #d4f4ec 0%, #d4e9f7 100%);
  color: #1a3a3a;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.95rem;
  font-weight: 500;
}

.balance-card {
  background: linear-gradient(135deg, #e8fcf7 0%, #e8f4fc 100%);
  padding: 1.5rem;
  border-radius: 12px;
}

.settlement {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.settlement:last-child {
  border-bottom: none;
}

.settlement-from {
  font-weight: 600;
  color: #1a3a3a;
}

.settlement-arrow {
  color: #22D3B5;
  font-weight: 700;
}

.settlement-to {
  font-weight: 600;
  color: #1a3a3a;
}

.settlement-amount {
  margin-left: auto;
  font-weight: 700;
  color: #22D3B5;
  font-size: 1.1rem;
}

.balance-details {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 2px solid #e0f0f0;
}

.balance-details h3 {
  color: #1a3a3a;
  margin-bottom: 1rem;
}

.balance-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
}

.positive {
  color: #22C55E;
  font-weight: 600;
}

.negative {
  color: #EF4444;
  font-weight: 600;
}

.neutral {
  color: #6a7a7a;
}

.balance-note {
  margin-top: 1rem;
  padding: 1rem;
  background: #e8f4fc;
  border-radius: 8px;
  font-size: 0.85rem;
  color: #3a4a5a;
  line-height: 1.5;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: #6a7a7a;
}

.expenses-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.expense-card {
  background: #f8fafb;
  padding: 1.25rem;
  border-radius: 12px;
  border: 1px solid #e0e8e8;
}

.expense-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 0.5rem;
}

.expense-header h3 {
  color: #1a3a3a;
  font-size: 1.1rem;
  margin: 0;
  flex: 1;
}

.btn-delete {
  background: none;
  border: none;
  color: #EF4444;
  font-size: 1.5rem;
  cursor: pointer;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.2s;
  flex-shrink: 0;
}

.btn-delete:hover {
  background: rgba(239, 68, 68, 0.1);
}

.expense-amount {
  color: #22D3B5;
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
}

.expense-meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.expense-payer {
  color: #5a6a6a;
  font-size: 0.9rem;
}

.expense-participants {
  color: #5a6a6a;
  font-size: 0.9rem;
}

.participants-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-top: 0.25rem;
}

.mini-chip {
  background: white;
  color: #3a4a4a;
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-size: 0.8rem;
  border: 1px solid #d0e0e0;
}

.expense-date {
  color: #8a9a9a;
  font-size: 0.8rem;
  margin-top: 0.5rem;
}

.danger-zone {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 2px solid #f0e0e0;
  text-align: center;
}

.btn-danger {
  background: white;
  color: #EF4444;
  border: 2px solid #EF4444;
  padding: 0.7rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-danger:hover {
  background: #EF4444;
  color: white;
}

.btn-primary {
  background: linear-gradient(135deg, #22D3B5 0%, #1E9FD8 100%);
  color: white;
  border: none;
  padding: 0.7rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s;
}

.btn-primary:hover {
  transform: translateY(-2px);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.btn-full {
  width: 100%;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: white;
  padding: 2rem;
  border-radius: 16px;
  max-width: 500px;
  width: 100%;
  position: relative;
  max-height: 90vh;
  overflow-y: auto;
}

.close-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: none;
  border: none;
  font-size: 2rem;
  cursor: pointer;
  color: #8a9a9a;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.2s;
}

.close-btn:hover {
  background: #f0f0f0;
}

.modal-content h2 {
  color: #1a3a3a;
  margin-bottom: 0.5rem;
}

.modal-content > p {
  color: #6a7a7a;
  margin-bottom: 1.5rem;
}

.link-box {
  background: #f5f9f9;
  padding: 1rem;
  border-radius: 8px;
  margin: 1.5rem 0;
  display: flex;
  gap: 0.5rem;
}

.link-box input {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #d0e0e0;
  border-radius: 4px;
  font-size: 0.9rem;
}

.btn-secondary {
  background: white;
  color: #22D3B5;
  border: 2px solid #22D3B5;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-secondary:hover {
  background: #22D3B5;
  color: white;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  color: #3a4a4a;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 0.8rem;
  border: 2px solid #d0e0e0;
  border-radius: 8px;
  font-size: 1rem;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #22D3B5;
}

.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  width: auto;
  cursor: pointer;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.modal-actions button {
  flex: 1;
}

.not-found {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
  background: linear-gradient(135deg, #e8f5f3 0%, #dbeef7 100%);
}

.not-found h1 {
  color: #1a3a3a;
  margin-bottom: 1rem;
}

.not-found p {
  color: #6a7a7a;
  margin-bottom: 2rem;
}

@media (max-width: 600px) {
  .header {
    flex-direction: column;
    align-items: stretch;
  }

  .header-content h1 {
    font-size: 1.5rem;
  }

  .summary-cards {
    grid-template-columns: 1fr;
  }

  .link-box {
    flex-direction: column;
  }

  .modal-actions {
    flex-direction: column;
  }

  .expense-meta {
    font-size: 0.85rem;
  }

  .settlement {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .settlement-amount {
    width: 100%;
    text-align: right;
  }
}
</style>
