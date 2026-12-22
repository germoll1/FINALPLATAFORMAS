import * as game from "../services/game.service.js";
export async function start(req, res) {
  res.status(201).json(game.view(await game.start(req.user.id, req.body)));
}
export async function current(req, res) {
  res.json(game.view(await game.active(req.user.id)));
}
export async function get(req, res) {
  res.json(game.view(await game.refresh(req.resource)));
}
export function action(path) {
  return async (req, res) =>
    res.json(game.view(await game.act(req.resource, path, req.body)));
}
export async function history(req, res) {
  res.json(await game.history(req.user.id, req.filters));
}
export async function stats(req, res) {
  res.json(game.stats(await game.history(req.user.id)));
}
export async function ranking(req, res) {
  res.json(await game.ranking(req.filters.mode));
}
