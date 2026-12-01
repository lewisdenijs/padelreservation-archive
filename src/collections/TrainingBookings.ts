import type { CollectionConfig } from 'payload'
import { editorsOnly, nobody } from '../access'
import { MAX_TRAINING_PARTICIPANTS } from '../lib/trainingCapacity'
import { checkTrainingBookingCapacity } from '../tasks/book-training/capacity'

export const TrainingBookings: CollectionConfig = {
  slug: 'trainingBookings',
  admin: {
    useAsTitle: 'name',
  },
  hooks: {
    beforeChange: [checkTrainingBookingCapacity],
  },
  access: {
    create: nobody,
    read: editorsOnly,
    update: editorsOnly,
    delete: editorsOnly,
  },
  fields: [
    {
      name: 'workshop',
      label: 'Training',
      type: 'relationship',
      relationTo: 'workshops',
      required: true,
    },
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
      required: true,
    },
    {
      name: 'participants',
      type: 'number',
      required: true,
      min: 1,
      max: MAX_TRAINING_PARTICIPANTS,
    },
    {
      name: 'sessionDate',
      label: 'Session date',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
  ],
}
