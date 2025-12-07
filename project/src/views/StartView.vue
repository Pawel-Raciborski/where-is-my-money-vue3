<template>
  <div class="start-view">
    <div class="container">
      <div class="logo">
        <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
          <rect x="10" y="20" width="60" height="45" rx="8" fill="#22D3B5" stroke="#fff" stroke-width="3"/>
          <rect x="20" y="30" width="40" height="25" rx="4" fill="#fff"/>
          <circle cx="40" cy="55" r="8" fill="#22D3B5"/>
        </svg>
      </div>

      <h1>Where is my money?</h1>
      <p class="tagline">Proste rozliczenia grupowe bez logowania. Utwórz grupę, udostępnij link i zacznij dzielić wydatki.</p>

      <button class="btn-primary" @click="showCreateForm = true">Utwórz grupę</button>

      <div class="divider">lub</div>

      <div class="join-section">
        <h3>Dołącz do istniejącej grupy</h3>
        <p class="small">Wklej link otrzymany od organizatora grupy</p>
        <div class="input-group">
          <input
            v-model="joinLink"
            type="text"
            placeholder="https://whereismymoney.app/g/..."
            @keyup.enter="joinGroup"
          >
          <button @click="joinGroup" class="btn-secondary">Przejdź</button>
        </div>
      </div>

      <div class="features">
        <div class="feature">
          <div class="feature-icon">👥</div>
          <h4>Bez rejestracji</h4>
          <p>Dostęp przez link. Żadnych haseł ani logowania.</p>
        </div>
        <div class="feature">
          <div class="feature-icon">📊</div>
          <h4>Automatyczne wyliczenia</h4>
          <p>System sam obliczy, kto komu ile jest winien.</p>
        </div>
        <div class="feature">
          <div class="feature-icon">💰</div>
          <h4>Proste rozliczenia</h4>
          <p>Dodawaj wydatki i śledź bilans w czasie rzeczywistym.</p>
        </div>
      </div>
    </div>

    <div v-if="showCreateForm" class="modal" @click.self="showCreateForm = false">
      <div class="modal-content">
        <button class="close-btn" @click="showCreateForm = false">×</button>
        <h2>Utwórz nową grupę</h2>
        <p>Podaj nazwę grupy i swoje imię</p>

        <form @submit.prevent="createGroup">
          <div class="form-group">
            <label>Nazwa grupy</label>
            <input
              v-model="groupName"
              type="text"
              placeholder="np. Wakacje w górach"
              required
            >
          </div>

          <div class="form-group">
            <label>Twoje imię</label>
            <input
              v-model="ownerName"
              type="text"
              placeholder="np. Anna"
              required
            >
          </div>

          <button type="submit" class="btn-primary btn-full">Utwórz grupę</button>
        </form>
      </div>
    </div>

    <div v-if="showSuccessModal" class="modal" @click.self="goToGroup">
      <div class="modal-content success-modal">
        <div class="success-icon">✓</div>
        <h2>Grupa utworzona!</h2>
        <p>Udostępnij ten link swoim znajomym, aby mogli dołączyć do grupy.</p>

        <div class="link-box">
          <input :value="shareableLink" readonly>
          <button @click="copyLink" class="btn-secondary">
            {{ copied ? 'Skopiowano!' : 'Kopiuj link' }}
          </button>
        </div>

        <p class="small">Kliknij link aby zaznaczyć lub użyj przycisku aby skopiować</p>

        <button @click="goToGroup" class="btn-primary btn-full">Przejdź do grupy</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useGroupsStore } from '../stores/useGroupsStore'

const router = useRouter()
const store = useGroupsStore()

const showCreateForm = ref(false)
const showSuccessModal = ref(false)
const groupName = ref('')
const ownerName = ref('')
const joinLink = ref('')
const createdGroupId = ref('')
const copied = ref(false)
const shareableLink = ref('')

async function createGroup() {
  if (!groupName.value || !ownerName.value) return

  try {
    const groupId = await store.createGroup(groupName.value, ownerName.value)
    createdGroupId.value = groupId
    shareableLink.value = `${window.location.origin}/group/${groupId}`

    showCreateForm.value = false
    showSuccessModal.value = true

    groupName.value = ''
    ownerName.value = ''
  } catch (error) {
    alert('Nie udało się utworzyć grupy. Spróbuj ponownie.')
  }
}

function joinGroup() {
  if (!joinLink.value) return

  const match = joinLink.value.match(/group\/([a-z0-9]+)/)
  if (match) {
    router.push(`/group/${match[1]}`)
  } else {
    alert('Nieprawidłowy link do grupy')
  }
}

function copyLink() {
  navigator.clipboard.writeText(shareableLink.value)
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
}

function goToGroup() {
  router.push(`/group/${createdGroupId.value}`)
}
</script>

<style scoped>
.start-view {
  min-height: 100vh;
  background: linear-gradient(135deg, #e8f5f3 0%, #dbeef7 100%);
  padding: 2rem 1rem;
}

.container {
  max-width: 600px;
  margin: 0 auto;
}

.logo {
  text-align: center;
  margin-bottom: 2rem;
}

h1 {
  text-align: center;
  color: #1a3a3a;
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.tagline {
  text-align: center;
  color: #5a7575;
  font-size: 1.1rem;
  line-height: 1.6;
  margin-bottom: 2rem;
}

.btn-primary {
  width: 100%;
  background: linear-gradient(135deg, #22D3B5 0%, #1E9FD8 100%);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(34, 211, 181, 0.4);
}

.divider {
  text-align: center;
  margin: 2rem 0;
  color: #8a9a9a;
  position: relative;
}

.divider::before,
.divider::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 40%;
  height: 1px;
  background: #c0d0d0;
}

.divider::before {
  left: 0;
}

.divider::after {
  right: 0;
}

.join-section {
  background: white;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 3rem;
}

.join-section h3 {
  color: #1a3a3a;
  margin-bottom: 0.5rem;
}

.small {
  font-size: 0.9rem;
  color: #7a8a8a;
  margin-bottom: 1rem;
}

.input-group {
  display: flex;
  gap: 0.5rem;
}

.input-group input {
  flex: 1;
  padding: 0.8rem;
  border: 2px solid #d0e0e0;
  border-radius: 8px;
  font-size: 1rem;
}

.btn-secondary {
  background: white;
  color: #22D3B5;
  border: 2px solid #22D3B5;
  padding: 0.8rem 1.5rem;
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

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1.5rem;
  margin-top: 3rem;
}

.feature {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.feature-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.feature h4 {
  color: #1a3a3a;
  margin-bottom: 0.5rem;
  font-size: 1rem;
}

.feature p {
  font-size: 0.85rem;
  color: #6a7a7a;
  line-height: 1.4;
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

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  color: #3a4a4a;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.form-group input {
  width: 100%;
  padding: 0.8rem;
  border: 2px solid #d0e0e0;
  border-radius: 8px;
  font-size: 1rem;
}

.form-group input:focus {
  outline: none;
  border-color: #22D3B5;
}

.btn-full {
  width: 100%;
}

.success-modal {
  text-align: center;
}

.success-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #22D3B5 0%, #1E9FD8 100%);
  color: white;
  font-size: 3rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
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

@media (max-width: 600px) {
  h1 {
    font-size: 2rem;
  }

  .input-group {
    flex-direction: column;
  }

  .features {
    grid-template-columns: 1fr;
  }

  .link-box {
    flex-direction: column;
  }
}
</style>
