import type { RequestHandler } from "express";
import type { ContactSettingsUpdateInput, SectionVisibilityInput, SettingsUpdateInput } from "@/shared";
import * as settingsService from "@/services/settings.service";
import { ok } from "@/utils/response";

export const getPublic: RequestHandler = async (_req, res) => {
  ok(res, await settingsService.getPublicSettings());
};

export const getAdmin: RequestHandler = async (_req, res) => {
  ok(res, await settingsService.getAdminSettings());
};

export const update: RequestHandler = async (_req, res) => {
  ok(res, await settingsService.updateSettings(res.locals.body as SettingsUpdateInput));
};

export const setSection: RequestHandler = async (_req, res) => {
  ok(res, await settingsService.setSection(res.locals.body as SectionVisibilityInput));
};

export const updateContact: RequestHandler = async (_req, res) => {
  ok(res, await settingsService.updateContact(res.locals.body as ContactSettingsUpdateInput));
};

export const reset: RequestHandler = async (_req, res) => {
  ok(res, await settingsService.resetSettings());
};
