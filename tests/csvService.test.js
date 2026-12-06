
const csvService = require("../src/services/csvService");
const gameRepository = require("../src/repositories/gameRepository");
const gameService = require("../src/services/gameService");

jest.mock("../src/repositories/gameRepository");
jest.mock("../src/services/gameService");

describe("CSV Service Tests", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // -------------------------
    // CSV EXPORT TESTS
    // -------------------------

    describe("CSV Export", () => {
        test("successfully exports game statistics with column headings", () => {
            gameRepository.getGamesByUser.mockReturnValue([
                {
                    gameDate: "2026-12-01",
                    opponent: "Clemson",
                    atBats: 4,
                    hits: 2,
                    doubles: 1,
                    triples: 0,
                    homeRuns: 1,
                    walks: 1,
                    hitByPitch: 0,
                    sacrificeFlies: 0,
                    strikeouts: 1,
                    stolenBases: 1
                }
            ]);

            const csv = csvService.exportGames(1);

            expect(csv).toContain("gameDate");
            expect(csv).toContain("opponent");
            expect(csv).toContain("atBats");
            expect(csv).toContain("hits");
            expect(csv).toContain("homeRuns");
            expect(csv).toContain("Clemson");
        });

        test("exports zero statistics as 0 instead of blank cells", () => {
            gameRepository.getGamesByUser.mockReturnValue([
                {
                    gameDate: "2026-12-01",
                    opponent: "Test Team",
                    atBats: 4,
                    hits: 1,
                    doubles: 0,
                    triples: 0,
                    homeRuns: 0,
                    walks: 0,
                    hitByPitch: 0,
                    sacrificeFlies: 0,
                    strikeouts: 2,
                    stolenBases: 0
                }
            ]);

            const csv = csvService.exportGames(1);
            const rows = csv.trim().split("\n");
            const values = rows[1].split(",");

            expect(values[4]).toBe("0");  // Doubles
            expect(values[5]).toBe("0");  // Triples
            expect(values[6]).toBe("0");  // Home runs
            expect(values[7]).toBe("0");  // Walks
            expect(values[8]).toBe("0");  // Hit by pitch
            expect(values[9]).toBe("0");  // Sacrifice flies
            expect(values[11]).toBe("0"); // Stolen bases
        });

        test("returns a CSV with headings when there are no games", () => {
            gameRepository.getGamesByUser.mockReturnValue([]);

            const csv = csvService.exportGames(1);

            expect(csv).toContain("gameDate");
            expect(csv).toContain("opponent");
            expect(csv).not.toContain("Clemson");
        });

        test("only exports games belonging to the requested user", () => {
            gameRepository.getGamesByUser.mockReturnValue([]);

            csvService.exportGames(5);

            expect(gameRepository.getGamesByUser).toHaveBeenCalledWith(5);
        });
    });

    // -------------------------
    // CSV IMPORT TESTS
    // -------------------------

    describe("CSV Import", () => {
        const validCsv = [
            "gameDate,opponent,atBats,hits,doubles,triples,homeRuns,walks,hitByPitch,sacrificeFlies,strikeouts,stolenBases",
            "2026-12-01,Clemson,4,2,1,0,1,1,0,0,1,1"
        ].join("\n");

        test("successfully imports a valid CSV row", () => {
            gameService.saveGame.mockReturnValue({ id: 1 });

            const result = csvService.importGames(1, validCsv);

            expect(result.imported).toBe(1);
            expect(result.errors).toHaveLength(0);
            expect(gameService.saveGame).toHaveBeenCalledTimes(1);
        });

        test("rejects CSV rows with negative statistics", () => {
            const invalidCsv = [
                "gameDate,opponent,atBats,hits,doubles,triples,homeRuns,walks,hitByPitch,sacrificeFlies,strikeouts,stolenBases",
                "2026-12-01,Clemson,4,2,-1,0,1,1,0,0,1,1"
            ].join("\n");

            gameService.saveGame.mockImplementation(() => {
                throw new Error("Statistics must be nonnegative whole numbers.");
            });

            const result = csvService.importGames(1, invalidCsv);

            expect(result.imported).toBe(0);
            expect(result.errors.length).toBeGreaterThan(0);
        });

        test("identifies invalid rows while importing valid rows", () => {
            const mixedCsv = [
                "gameDate,opponent,atBats,hits,doubles,triples,homeRuns,walks,hitByPitch,sacrificeFlies,strikeouts,stolenBases",
                "2026-12-01,Clemson,4,2,1,0,1,1,0,0,1,1",
                "2026-12-02,Anderson,4,2,-1,0,0,1,0,0,1,0"
            ].join("\n");

            gameService.saveGame
                .mockReturnValueOnce({ id: 1 })
                .mockImplementationOnce(() => {
                    throw new Error("Statistics must be nonnegative whole numbers.");
                });

            const result = csvService.importGames(1, mixedCsv);

            expect(result.imported).toBe(1);
            expect(result.errors.length).toBe(1);
        });

        test("rejects CSV files with missing required headers", () => {
            const invalidHeaders = [
                "gameDate,opponent,atBats,hits",
                "2026-12-01,Clemson,4,2"
            ].join("\n");

            const result = csvService.importGames(1, invalidHeaders);

            expect(result.imported).toBe(0);
            expect(result.errors.length).toBeGreaterThan(0);
            expect(gameService.saveGame).not.toHaveBeenCalled();
        });

        test("rejects an empty CSV file", () => {
            const result = csvService.importGames(1, "");

            expect(result.imported).toBe(0);
            expect(result.errors.length).toBeGreaterThan(0);
        });
    });
});
