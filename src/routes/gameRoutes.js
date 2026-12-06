const express = require("express");
const router = express.Router();
const multer = require("multer");
const requireAuth = require("../middleware/authMiddleware");
const gameService = require("../services/gameService");
const gameRepository = require("../repositories/gameRepository");
const csvService = require("../services/csvService");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 2 * 1024 * 1024
    },
    fileFilter: (req, file, callback) => {
        if (!file.originalname.toLowerCase().endsWith(".csv")) {
            return callback(
                new Error("Only CSV files are allowed.")
            );
        }

        callback(null, true);
    }
});

router.get("/games/new", requireAuth, (req, res) => {
    res.render("game-entry", { error: null });
});

router.post("/games", requireAuth, (req, res) => {
    try {
        const game = {
            gameDate: req.body.date,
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
        const game = {
            gameDate: req.body.gameDate,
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

        const updated = gameService.updateGame(
            req.session.userId,
            Number(req.params.id),
            game,
            stats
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

router.post("/games/import",
    requireAuth,
    upload.single("csvFile"),
    (req, res) => {
        if (!req.file) {
            return res.status(400).send("Please select a CSV file.");
        }

        try {
            const results = csvService.importGames(
                req.session.userId,
                req.file.buffer
            );

            res.render("import-results", { results });

        } catch (error) {
            console.error("CSV import error:", error);

            res.status(400).send(
                "Unable to import CSV. Check the file format."
            );
        }
    }
);

module.exports = router;