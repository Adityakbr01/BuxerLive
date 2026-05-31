import type { Request, Response } from 'express'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiResponse } from '@/utils/ApiResponse'
import * as pollsService from './polls.service'
import { ApiError } from '@/utils/ApiError'

function p(params: Record<string, unknown>, key: string): string {
  return String(params[key] ?? '')
}

export const getActive = asyncHandler(async (_req: Request, res: Response) => {
  const list = await pollsService.getActivePolls()
  return ApiResponse.success(res, { data: list })
})

export const getResults = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const poll = await pollsService.getPollResults(id)
  return ApiResponse.success(res, { data: poll })
})

export const vote = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const { optionIndex } = req.body

  if (optionIndex === undefined) {
    throw new ApiError({ statusCode: 400, message: 'optionIndex is required' })
  }

  const poll = await pollsService.voteOnPoll(id, Number(optionIndex), userId)
  return ApiResponse.success(res, { data: poll, message: 'Vote registered successfully' })
})

// Admin endpoints

export const getPoll = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const poll = await pollsService.getPollById(id)
  return ApiResponse.success(res, { data: poll })
})

export const update = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const poll = await pollsService.updatePoll(id, req.body)
  return ApiResponse.success(res, { data: poll, message: 'Poll updated successfully' })
})

export const create = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const poll = await pollsService.createPoll({
    ...req.body,
    createdBy: userId as any,
  })
  return ApiResponse.success(res, { data: poll, message: 'Poll created successfully', statusCode: 201 })
})

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  await pollsService.deletePoll(id)
  return ApiResponse.success(res, { message: 'Poll deleted successfully' })
})

export const getAllPolls = asyncHandler(async (_req: Request, res: Response) => {
  const list = await pollsService.getAllPolls()
  return ApiResponse.success(res, { data: list })
})
