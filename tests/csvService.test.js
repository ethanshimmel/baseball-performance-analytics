jest.mock("../src/repositories/gameRepository", () => ({
    getGamesByUser: jest.fn()
}));

const csvService = require("../src/services/csvService");
const gameRepository = require("../src/repositories/gameRepository");

describe("CSV Export Tests", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("exports games with camelCase headings", () => {
        gameRepository.getGamesByUser.mockReturnValue([
            {
                gameDate: "2026-03-10",
                opponent: "Example College",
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
            }
        ]);

        const result = csvService.exportGames(1);

        expect(result).toContain(
            "gameDate,opponent,atBats,hits"
        );

        expect(result).toContain("Example College");
        expect(result).toContain("2026-03-10");

        expect(gameRepository.getGamesByUser)
            .toHaveBeenCalledWith(1);
    });

    test("exports headings when no games exist", () => {
        gameRepository.getGamesByUser.mockReturnValue([]);

        const result = csvService.exportGames(1);

        expect(result).toContain(
            "gameDate,opponent,atBats"
        );
    });

});