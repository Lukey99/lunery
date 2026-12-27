import type { Mutation } from './mutations'
import type { Party } from './types'

export interface Workspace {
  parties: Party[]
  favorites: string[]
}

const upsert = <T extends { id: string }>(items: T[], item: T): T[] =>
  items.some((current) => current.id === item.id)
    ? items.map((current) => (current.id === item.id ? item : current))
    : [...items, item]

const without = <T extends { id: string }>(items: T[], id: string) =>
  items.filter((item) => item.id !== id)

const updateParty = (state: Workspace, id: string, change: (party: Party) => Party): Workspace => ({
  ...state,
  parties: state.parties.map((party) => (party.id === id ? change(party) : party)),
})

/** Version locale et immédiate de ce que fera le serveur. Fonction pure. */
export function reduce(state: Workspace, mutation: Mutation): Workspace {
  switch (mutation.type) {
    case 'party.create':
      return { ...state, parties: upsert(state.parties, mutation.party) }
    case 'party.update':
      return updateParty(state, mutation.partyId, (party) => ({
        ...party,
        ...mutation.patch,
      }))
    case 'party.delete':
      return { ...state, parties: without(state.parties, mutation.partyId) }
    case 'guest.save':
      return updateParty(state, mutation.partyId, (party) => ({
        ...party,
        guests: upsert(party.guests, mutation.item),
      }))
    case 'guest.delete':
      return updateParty(state, mutation.partyId, (party) => ({
        ...party,
        guests: without(party.guests, mutation.itemId),
      }))
    case 'task.save':
      return updateParty(state, mutation.partyId, (party) => ({
        ...party,
        tasks: upsert(party.tasks, mutation.item),
      }))
    case 'task.delete':
      return updateParty(state, mutation.partyId, (party) => ({
        ...party,
        tasks: without(party.tasks, mutation.itemId),
      }))
    case 'expense.save':
      return updateParty(state, mutation.partyId, (party) => ({
        ...party,
        expenses: upsert(party.expenses, mutation.item),
      }))
    case 'expense.delete':
      return updateParty(state, mutation.partyId, (party) => ({
        ...party,
        expenses: without(party.expenses, mutation.itemId),
      }))
    case 'link.save':
      return updateParty(state, mutation.partyId, (party) => ({
        ...party,
        links: upsert(party.links, mutation.item),
      }))
    case 'link.delete':
      return updateParty(state, mutation.partyId, (party) => ({
        ...party,
        links: without(party.links, mutation.itemId),
      }))
    case 'favorites.set':
      return { ...state, favorites: mutation.themeIds }
  }
}
