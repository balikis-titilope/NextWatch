import { render, screen, userEvent } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSimilarMovies } from "../../../../hooks/useSimilarMovies";
import MoreLikeScreen from "../[id]";

jest.mock("@expo/vector-icons", () => ({ Ionicons: () => null }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
  Stack: { Screen: () => null },
}));
jest.mock("../../../../hooks/useSimilarMovies", () => ({ useSimilarMovies: jest.fn() }));
jest.mock("expo-constants", () => ({
  __esModule: true,
  default: { expoConfig: { extra: { apiBaseUrl: "https://api.test" } } },
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const CARD = {
  id: 19995,
  media_type: "movie" as const,
  title: "Avatar",
  release_date: "2009-12-16",
  poster_path: "/a.jpg",
  predicted_score: 49,
};

function mockQuery(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    data: undefined,
    isLoading: false,
    isError: false,
    error: null,
    refetch: jest.fn(),
    ...overrides,
  };
}

describe("MoreLikeScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useLocalSearchParams as jest.Mock).mockReturnValue({
      type: "movie",
      id: "157336",
      title: "Interstellar",
    });
  });

  test("asks for the similar titles of the chosen title and names it in the heading", async () => {
    (useSimilarMovies as jest.Mock).mockReturnValue(mockQuery({ data: [CARD] }));

    await render(<MoreLikeScreen />);

    expect(useSimilarMovies).toHaveBeenCalledWith("movie", 157336, 30);
    expect(screen.getByText("Because you liked Interstellar")).toBeOnTheScreen();
    expect(screen.getByText("Avatar")).toBeOnTheScreen();
  });

  test("opens a result's detail page", async () => {
    (useSimilarMovies as jest.Mock).mockReturnValue(mockQuery({ data: [CARD] }));

    await render(<MoreLikeScreen />);
    await userEvent.press(screen.getByRole("button", { name: "Avatar" }));

    expect(router.push).toHaveBeenCalledWith("/movie/movie/19995");
  });

  test("shows an empty message when there are no matches", async () => {
    (useSimilarMovies as jest.Mock).mockReturnValue(mockQuery({ data: [] }));

    await render(<MoreLikeScreen />);

    expect(screen.getByText("No new matches for this title yet")).toBeOnTheScreen();
  });

  test("shows an error with a retry", async () => {
    const refetch = jest.fn();
    (useSimilarMovies as jest.Mock).mockReturnValue(
      mockQuery({ isError: true, error: new Error("boom"), refetch }),
    );

    await render(<MoreLikeScreen />);
    await userEvent.press(screen.getByText("Retry"));

    expect(refetch).toHaveBeenCalled();
  });
});
