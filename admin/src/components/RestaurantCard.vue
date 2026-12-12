<script setup>
import { computed } from 'vue'

const props = defineProps({
  restaurant: {
    type: Object,
    required: true,
  },
  variant: {
    type: String,
    default: 'request',
    validator: (value) => ['request', 'registered'].includes(value),
  },
})

const emit = defineEmits(['open', 'remove'])

const isRegistered = computed(() => props.variant === 'registered')
const fields = computed(() =>
  isRegistered.value
    ? [
        { label: 'Owner Name', value: props.restaurant.ownerName },
        { label: 'Mobile No', value: props.restaurant.ownerNumber },
        { label: 'E-mail', value: props.restaurant.restaurantEmail },
        { label: 'Restaurant Name', value: props.restaurant.restaurantName },
      ]
    : [
        { label: 'Name', value: props.restaurant.ownerName },
        { label: 'Mobile No', value: props.restaurant.ownerNumber },
        { label: 'E-mail', value: props.restaurant.restaurantEmail },
        { label: 'Company Name', value: props.restaurant.companyName },
      ],
)
</script>

<template>
  <article
    class="registration-card"
    :data-card-variant="variant"
    :data-request-id="restaurant.id"
    :data-request-status="restaurant.status"
  >
    <dl class="registration-details">
      <div
        v-for="field in fields"
        :key="field.label"
        class="request-detail-row"
      >
        <dt>{{ field.label }}</dt>
        <dd>{{ field.value }}</dd>
      </div>
    </dl>

    <div class="registration-card-actions">
      <button
        class="registration-open-button"
        type="button"
        :aria-label="'Open ' + restaurant.restaurantName"
        @click="emit('open', restaurant.id)"
      >
        Open
      </button>
      <button
        v-if="isRegistered"
        class="registration-remove-button"
        type="button"
        :aria-label="'Remove ' + restaurant.restaurantName"
        @click="emit('remove', restaurant.id)"
      >
        Remove
      </button>
    </div>
  </article>
</template>
