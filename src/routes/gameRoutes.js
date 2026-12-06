const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/authMiddleware");
const gameService = require("../services/gameService");
const gameRepository = require("../repositories/gameRepository");
const csvService = require("../services/csvService");

router.get("/games/new", requireAuth, (req, res) => {
    res.render("game-entry", { error: null });
});

router.post("/games", requireAuth, (req, res) => {
    try {
        const game = {
            date: req.body.date,
            opponent: req.body.opponent
        };

        const stats = {
            atBats: Number(req.body.atBats),
            hits: Number(req.body.hits),
            doubles: Number(req.body.doubles),
            triples: Number(req.body.triples),
            homeRuns: Number(req.body.homeRuns),
            walks: Number(req.body.walks),
            hitByPitch: Number(req.body.hitByPitch),
            sacrificeFlies: Number(req.body.sacrificeFlies),
            strikeouts: Number(req.body.strikeouts),
            stolenBases: Number(req.body.stolenBases)
        };

        gameService.saveGame(req.session.userId, game, stats);

        res.redirect("/dashboard");
    } catch (error) {
        res.status(400).render("game-entry", {
            error: error.message
        });
    }
});

router.get("/games/:id/edit", requireAuth, (req, res) => {
    const game = gameRepository.getGameByIdForUser(
        Number(req.params.id),
        req.session.userId
    );

    if (!game) {
        return res.status(404).send("Game not found.");
    }

    res.render("game-edit", { game, error: null });
});

router.post("/games/:id/edit", requireAuth, (req, res) => {
    try {
        const updated = gameService.updateGame(
            req.session.userId,
            Number(req.params.id),
            req.body
        );

        if (!updated) {
            return res.status(404).send("Game not found.");
        }

        res.redirect("/dashboard");
    } catch (error) {
        const game = gameRepository.getGameByIdForUser(
            Number(req.params.id),
            req.session.userId
        );

        if (!game) {
            return res.status(404).send("Game not found.");
        }

        res.status(400).render("game-edit", {
            game: { ...game, ...req.body },
            error: error.message
        });
    }
});

router.post("/games/:id/delete", requireAuth, (req, res) => {
    const deleted = gameService.deleteGame(
        req.session.userId,
        Number(req.params.id)
    );

    if (!deleted) {
        return res.status(404).send("Game not found.");
    }

    res.redirect("/dashboard");
});


router.get("/games/export", requireAuth, (req, res) => {
    try {
        const csv = csvService.exportGames(req.session.userId);

        res.setHeader("Content-Type", "text/csv; charset=utf-8");

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=baseball-statistics.csv"
        );

        res.send(csv);
    } catch (error) {
        console.error("CSV export error:", error);
        res.status(500).send("Unable to export statistics.");
    }
});

module.exports = router;