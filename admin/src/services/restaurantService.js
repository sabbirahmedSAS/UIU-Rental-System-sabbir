import { reactive } from 'vue'
import {
  mockRegisteredRestaurants,
  mockRegistrationRequests,
} from '../data/mockRestaurantData.js'

function copyRestaurant(restaurant) {
  return {
    ...restaurant,
    documents: Object.fromEntries(
      Object.entries(restaurant.documents || {}).map(([key, file]) => [
        key,
        { ...file },
      ]),
    ),
  }
}

export const restaurantState = reactive({
  registrationRequests: mockRegistrationRequests.map(copyRestaurant),
  registeredRestaurants: mockRegisteredRestaurants.map(copyRestaurant),
})

export function getPendingRegistrationRequests() {
  return restaurantState.registrationRequests.filter(
    (request) => request.status === 'pending',
  )
}

export function searchRegisteredRestaurants(query = '') {
  const searchTerm = query.trim().toLowerCase()
  const restaurants = restaurantState.registeredRestaurants

  if (!searchTerm) {
    return restaurants
  }

  return restaurants.filter((restaurant) =>
    [
      restaurant.ownerName,
      restaurant.ownerNumber,
      restaurant.restaurantEmail,
      restaurant.restaurantName,
    ].some((value) => String(value ?? '').toLowerCase().includes(searchTerm)),
  )
}

export function findRegistrationRequestById(id) {
  return restaurantState.registrationRequests.find(
    (request) => request.id === id,
  )
}

export function findRegisteredRestaurantById(id) {
  return restaurantState.registeredRestaurants.find(
    (restaurant) => restaurant.id === id,
  )
}

export function acceptRegistrationRequest(id) {
  const request = findRegistrationRequestById(id)

  if (!request) {
    return { ok: false, error: 'not-found' }
  }

  const existingRestaurant = findRegisteredRestaurantById(id)
  if (existingRestaurant) {
    request.status = 'approved'
    return { ok: true, restaurant: existingRestaurant, alreadyRegistered: true }
  }

  if (request.status !== 'pending') {
    return { ok: false, error: 'not-pending' }
  }

  request.status = 'approved'
  const restaurant = copyRestaurant(request)
  restaurantState.registeredRestaurants.push(restaurant)

  return { ok: true, restaurant, alreadyRegistered: false }
}

export function rejectRegistrationRequest(id) {
  const request = findRegistrationRequestById(id)

  if (!request) {
    return { ok: false, error: 'not-found' }
  }

  if (request.status !== 'pending') {
    return { ok: false, error: 'not-pending' }
  }

  request.status = 'rejected'
  return { ok: true, request }
}

export function removeRegisteredRestaurant(id) {
  const index = restaurantState.registeredRestaurants.findIndex(
    (restaurant) => restaurant.id === id,
  )

  if (index === -1) {
    return { ok: false, error: 'not-found' }
  }

  const [restaurant] = restaurantState.registeredRestaurants.splice(index, 1)
  return { ok: true, restaurant }
}
