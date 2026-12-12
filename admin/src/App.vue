<script setup>
import { computed, ref } from 'vue'
import RestaurantCard from './components/RestaurantCard.vue'
import {
  acceptRegistrationRequest,
  findRegisteredRestaurantById,
  findRegistrationRequestById,
  getPendingRegistrationRequests,
  rejectRegistrationRequest,
  removeRegisteredRestaurant,
  searchRegisteredRestaurants,
} from './services/restaurantService.js'

const phoneNumber = ref('')
const password = ref('')
const formMessage = ref('')
const currentPage = ref('login')
const selectedTab = ref('request')
const dashboardView = ref('list')
const selectedRecordId = ref(null)
const searchQuery = ref('')
const requestFeedback = ref('')

const pendingRequests = computed(() => getPendingRegistrationRequests())
const filteredRestaurants = computed(() =>
  searchRegisteredRestaurants(searchQuery.value),
)

const selectedRecord = computed(() => {
  if (selectedRecordId.value === null) {
    return null
  }

  return selectedTab.value === 'request'
    ? findRegistrationRequestById(selectedRecordId.value)
    : findRegisteredRestaurantById(selectedRecordId.value)
})

const selectedRecordDetails = computed(() => {
  const record = selectedRecord.value
  if (!record) {
    return []
  }

  const documents = record.documents || {}
  return [
    { label: 'Owners Name', value: record.ownerName },
    { label: 'Owners Number', value: record.ownerNumber },
    { label: 'Restaurant Name', value: record.restaurantName },
    { label: 'Restaurant Number', value: record.restaurantNumber },
    { label: 'Restaurant Email', value: record.restaurantEmail },
    { label: 'Restaurant Address', value: record.restaurantAddress },
    {
      label: 'Restaurant Trade License',
      downloadFile: documents.tradeLicense || null,
    },
    {
      label: 'Restaurant Owners NID',
      downloadFile: documents.ownersNid || null,
    },
    {
      label: 'Restaurant Image',
      downloadFile: documents.restaurantImage || null,
    },
  ]
})

const canDecideRequest = computed(
  () =>
    selectedTab.value === 'request' && selectedRecord.value?.status === 'pending',
)

function handleLogin() {
  if (!phoneNumber.value.trim() || !password.value) {
    formMessage.value = 'Enter your number and password.'
    return
  }

  formMessage.value = ''
  currentPage.value = 'dashboard'
}

function handleLogout() {
  phoneNumber.value = ''
  password.value = ''
  formMessage.value = ''
  selectedRecordId.value = null
  searchQuery.value = ''
  selectedTab.value = 'request'
  dashboardView.value = 'list'
  requestFeedback.value = ''
  currentPage.value = 'login'
}

function openRegistrationRequest(requestId) {
  const request = findRegistrationRequestById(requestId)
  if (!request || request.status !== 'pending') {
    requestFeedback.value = `Registration request ${requestId} could not be found.`
    return
  }

  selectedRecordId.value = request.id
  selectedTab.value = 'request'
  dashboardView.value = 'details'
  requestFeedback.value = ''
}

function openRegisteredRestaurant(restaurantId) {
  const restaurant = findRegisteredRestaurantById(restaurantId)
  if (!restaurant) {
    requestFeedback.value = `Registered restaurant ${restaurantId} could not be found.`
    return
  }

  selectedRecordId.value = restaurant.id
  selectedTab.value = 'restaurants'
  dashboardView.value = 'details'
  requestFeedback.value = ''
}

function selectDashboardTab(tab) {
  selectedTab.value = tab
  dashboardView.value = 'list'
  selectedRecordId.value = null
  requestFeedback.value = ''
}

function returnToList() {
  dashboardView.value = 'list'
  requestFeedback.value = ''
}

function acceptSelectedRequest() {
  if (!selectedRecordId.value) {
    requestFeedback.value = 'Select a registration request first.'
    return
  }

  const result = acceptRegistrationRequest(selectedRecordId.value)
  if (!result.ok) {
    requestFeedback.value =
      result.error === 'not-found'
        ? 'This registration request could not be found.'
        : 'This registration request is no longer pending.'
    return
  }

  requestFeedback.value = result.alreadyRegistered
    ? `${result.restaurant.restaurantName} is already registered.`
    : `${result.restaurant.restaurantName} was approved and added to Registered Restaurant.`
}

function rejectSelectedRequest() {
  if (!selectedRecordId.value) {
    requestFeedback.value = 'Select a registration request first.'
    return
  }

  const result = rejectRegistrationRequest(selectedRecordId.value)
  if (!result.ok) {
    requestFeedback.value =
      result.error === 'not-found'
        ? 'This registration request could not be found.'
        : 'This registration request is no longer pending.'
    return
  }

  requestFeedback.value = `${result.request.restaurantName} was rejected.`
}

function showDownloadFeedback(label) {
  if (!selectedRecord.value) {
    requestFeedback.value = 'Select a restaurant first.'
    return
  }

  requestFeedback.value = `${selectedRecord.value.restaurantName}: ${label} is not available to download in this frontend preview.`
}

function removeRestaurant(restaurantId) {
  const restaurant = findRegisteredRestaurantById(restaurantId)
  if (!restaurant) {
    requestFeedback.value = 'This registered restaurant could not be found.'
    return
  }

  if (!window.confirm(`Remove ${restaurant.restaurantName} from Registered Restaurant?`)) {
    return
  }

  const result = removeRegisteredRestaurant(restaurantId)
  if (!result.ok) {
    requestFeedback.value = 'This registered restaurant could not be found.'
    return
  }

  requestFeedback.value = `${result.restaurant.restaurantName} was removed.`
}

function handleSearchInput() {
  requestFeedback.value = ''
}
</script>

<template>
  <div v-if="currentPage === 'login'" class="page-shell">
    <header class="site-header">
      <a class="brand" href="#" aria-label="ReserveHub home">
        <svg
          class="brand-icon"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 5.2v1.5m-1.1-1.5h2.2M5.2 16.2c.4-4.5 2.4-7.5 6.8-9 4.4 1.5 6.4 4.5 6.8 9M3.3 16.2h17.4M5.2 16.2l1.2 2.6h11.2l1.2-2.6M8 21h8"
            stroke="currentColor"
            stroke-width="1.45"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span>ReserveHub</span>
      </a>
    </header>

    <main class="main-content">
      <section class="login-card" aria-labelledby="login-heading">
        <h1 id="login-heading">Login</h1>
        <form class="login-form" novalidate @submit.prevent="handleLogin">
          <input
            v-model="phoneNumber"
            type="tel"
            name="phone"
            autocomplete="tel"
            aria-label="Your number"
            placeholder="Enter Your Number"
          />
          <input
            v-model="password"
            type="password"
            name="password"
            autocomplete="current-password"
            aria-label="Your password"
            placeholder="Enter Your Password"
          />
          <button type="submit">Login</button>
          <p v-if="formMessage" class="form-message" role="status">
            {{ formMessage }}
          </p>
        </form>
      </section>
    </main>

    <footer class="site-footer">
      <div class="footer-content">
        <div class="footer-columns">
          <section class="footer-column" aria-labelledby="footer-reservehub">
            <h2 id="footer-reservehub">ReserveHub</h2>
            <a href="#">About us</a>
            <a href="#">Blog</a>
          </section>

          <section class="footer-column" aria-labelledby="footer-restaurant">
            <h2 id="footer-restaurant">Restaurant</h2>
            <a href="#">Register my restaurant</a>
          </section>

          <section class="footer-column" aria-labelledby="footer-follow">
            <h2 id="footer-follow">Follow us on</h2>
          </section>

          <section class="footer-contact" aria-labelledby="footer-contact-heading">
            <h2 id="footer-contact-heading">Contact</h2>
            <a href="mailto:support@reservehub.com">support@reservehub.com</a>
            <p>Mobile No: 01XXXXXXXXX</p>
          </section>
        </div>
      </div>
    </footer>
  </div>

  <div v-else class="dashboard-shell">
    <header class="dashboard-header">
      <div class="dashboard-container dashboard-header-inner">
        <a class="dashboard-brand" href="#" aria-label="ReserveHub home" @click.prevent>
          <svg
            class="dashboard-brand-icon"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 5.2v1.5m-1.1-1.5h2.2M5.2 16.2c.4-4.5 2.4-7.5 6.8-9 4.4 1.5 6.4 4.5 6.8 9M3.3 16.2h17.4M5.2 16.2l1.2 2.6h11.2l1.2-2.6M8 21h8"
              stroke="currentColor"
              stroke-width="1.45"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span>ReserveHub</span>
        </a>
        <button class="dashboard-logout" type="button" @click="handleLogout">
          Logout
        </button>
      </div>
    </header>

    <nav
      class="dashboard-tabs dashboard-container"
      role="tablist"
      aria-label="Dashboard sections"
    >
      <button
        id="registration-request-tab"
        class="dashboard-tab"
        :class="{ 'is-active': selectedTab === 'request' }"
        type="button"
        role="tab"
        :aria-selected="selectedTab === 'request'"
        @click="selectDashboardTab('request')"
      >
        Registration Request Panel
      </button>
      <button
        id="registered-restaurant-tab"
        class="dashboard-tab"
        :class="{ 'is-active': selectedTab === 'restaurants' }"
        type="button"
        role="tab"
        :aria-selected="selectedTab === 'restaurants'"
        @click="selectDashboardTab('restaurants')"
      >
        Registered Restaurant
      </button>
    </nav>

    <main class="dashboard-main" aria-label="Dashboard content">
      <section
        v-if="selectedTab === 'request' && dashboardView === 'list'"
        class="registration-panel"
        aria-label="Registration requests"
      >
        <div class="registration-list">
          <RestaurantCard
            v-for="request in pendingRequests"
            :key="request.id"
            :restaurant="request"
            @open="openRegistrationRequest"
          />
        </div>
        <p v-if="requestFeedback" class="visually-hidden" role="status">
          {{ requestFeedback }}
        </p>
      </section>

      <section
        v-else-if="selectedTab === 'restaurants' && dashboardView === 'list'"
        class="registration-panel registered-restaurants-page"
        aria-label="Registered restaurants"
      >
        <label class="restaurant-search-wrap">
          <span class="visually-hidden">Search registered restaurants</span>
          <input
            v-model="searchQuery"
            class="restaurant-search-input"
            type="search"
            placeholder="Search restaurants"
            @input="handleSearchInput"
          />
        </label>

        <p v-if="requestFeedback" class="registered-feedback" role="status">
          {{ requestFeedback }}
        </p>
        <p
          v-if="filteredRestaurants.length === 0"
          class="registered-empty-state"
          role="status"
        >
          No registered restaurants found
        </p>
        <div v-else class="registration-list">
          <RestaurantCard
            v-for="restaurant in filteredRestaurants"
            :key="restaurant.id"
            :restaurant="restaurant"
            variant="registered"
            @open="openRegisteredRestaurant"
            @remove="removeRestaurant"
          />
        </div>
      </section>

      <section
        v-else-if="dashboardView === 'details' && selectedRecord"
        class="request-details-page"
        :aria-label="
          selectedTab === 'request'
            ? 'Restaurant registration request details'
            : 'Registered restaurant details'
        "
      >
        <div class="request-details-container">
          <button
            class="request-back-button"
            type="button"
            @click="returnToList"
          >
            <span aria-hidden="true">&larr;</span>
            {{ selectedTab === 'request' ? 'Back to requests' : 'Back to restaurants' }}
          </button>

          <div class="request-info-card">
            <dl class="request-details-list">
              <div
                v-for="detail in selectedRecordDetails"
                :key="detail.label"
                class="request-details-row"
              >
                <dt>{{ detail.label }}</dt>
                <span class="request-details-separator" aria-hidden="true">
                  :
                </span>
                <dd>
                  <a
                    v-if="detail.downloadFile"
                    href="#"
                    :data-file-name="detail.downloadFile.name"
                    :aria-label="
                      'Download ' +
                      detail.label +
                      ' for ' +
                      selectedRecord.restaurantName
                    "
                    @click.prevent="showDownloadFeedback(detail.label)"
                  >
                    Download
                  </a>
                  <span v-else>{{ detail.value }}</span>
                </dd>
              </div>
            </dl>

            <div v-if="canDecideRequest" class="request-actions">
              <button
                class="request-action-button request-accept-button"
                type="button"
                @click="acceptSelectedRequest"
              >
                Accept
              </button>
              <button
                class="request-action-button request-reject-button"
                type="button"
                @click="rejectSelectedRequest"
              >
                Reject
              </button>
            </div>
            <p v-if="requestFeedback" class="request-feedback" role="status">
              {{ requestFeedback }}
            </p>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
