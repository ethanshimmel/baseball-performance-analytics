
jest.mock("../src/repositories/gameRepository", () => ({
    createGame: jest.fn(),
    updateGame: jest.fn(),
    deleteGame: jest.fn()
}));

const gameService = require("../src/services/gameService");
const gameRepository = require("../src/repositories/gameRepository");

describe("Game Service Tests", () => {
    const validGame = {
        game_date: "2026-04-10",
        opponent: "Example College"
    };

    const validStats = {
        atBats: 4,
        hits: 2,
        doubles: 1,
        triples: 0,
        homeRuns: 0,
        walks: 1,
        hitByPitch: 0,
        sacrificeFlies: 0,
        strikeouts: 1,
        stolenBases: 0
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    // EDIT GAME TESTS

    test("successfully updates a game", () => {
        gameRepository.updateGame.mockReturnValue(true);

        const result = gameService.updateGame(
            1,
            5,
            {
                ...validGame,
                ...validStats
            }
        );

        expect(result).toBe(true);
        expect(gameRepository.updateGame)
            .toHaveBeenCalled();
    });

    test("rejects invalid game statistics", () => {
        expect(() => {
            gameService.updateGame(1, 5, {
                ...validGame,
                ...validStats,
                hits: -1
            });
        }).toThrow();

        expect(gameRepository.updateGame)
            .not.toHaveBeenCalled();
    });

    test("rejects more hits than at-bats", () => {
        expect(() => {
            gameService.updateGame(1, 5, {
                ...validGame,
                ...validStats,
                hits: 5
            });
        }).toThrow();
    });

    // DELETE GAME TESTS

    test("successfully deletes a game", () => {
        gameRepository.deleteGame.mockReturnValue(true);

        const result = gameService.deleteGame(1, 5);

        expect(result).toBe(true);
        expect(gameRepository.deleteGame)
            .toHaveBeenCalledWith(5, 1);
    });

    test("returns false when game cannot be deleted", () => {
        gameRepository.deleteGame.mockReturnValue(false);

        const result = gameService.deleteGame(1, 99);

        expect(result).toBe(false);
    });
});
