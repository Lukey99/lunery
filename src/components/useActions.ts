'use client'

import { useCallback } from 'react'
import type { Mutation } from '@/domain/mutations'
import { useDevice } from './device/DeviceContext'
import { useStore } from './Store'

/** Enregistre une modification, avec un message et une annulation facultatifs. */
export function useActions() {
  const { dispatch } = useStore()
  const { toast } = useDevice()
  return useCallback(
    (mutation: Mutation, feedback?: { message: string; undo?: Mutation }) => {
      const run = async (next: Mutation) => {
        const error = await dispatch(next)
        if (error) toast(error)
      }
      void run(mutation)
      if (feedback) {
        const { message, undo } = feedback
        toast(message, undo && (() => void run(undo)))
      }
    },
    [dispatch, toast],
  )
}
