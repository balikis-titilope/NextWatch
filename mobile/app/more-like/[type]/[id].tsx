import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PageColumn } from "../../../components/PageColumn";
import { PosterCard } from "../../../components/PosterCard";
import { PrimaryButton } from "../../../components/PrimaryButton";
import { posterUrl, POSTER_GRID_GAP } from "../../../constants/config";
import { useCardLayout } from "../../../hooks/useCardLayout";
import { useSimilarMovies } from "../../../hooks/useSimilarMovies";
import { useTheme } from "../../../hooks/useTheme";
import { apiErrorMessage } from "../../../lib/api";
import type { MediaType } from "../../../types/api";

const MORE_LIKE_TOP_N = 30;
const SKELETON_KEYS = ["a", "b", "c", "d", "e", "f"];

// "Because you liked X", for any one title the user rated 4-5 stars. Home keeps
// its own three rows; this screen is the same similar-titles call for a title
// the user picks, shown as a full grid.
// No match badge: the percentage from this endpoint is closeness to the source
// title, not the user's own match score, so it would disagree with the detail
// page (Home hides it on its Because rows for the same reason).
export default function MoreLikeScreen() {
  const theme = useTheme();
  const { type, id, title } = useLocalSearchParams<{ type: string; id: string; title?: string }>();
  const mediaType: MediaType = type === "tv" ? "tv" : "movie";
  const similar = useSimilarMovies(mediaType, Number(id), MORE_LIKE_TOP_N);
  const { gridCardWidth } = useCardLayout();

  const heading = title ? `Because you liked ${title}` : "More like this";

  return (
    <SafeAreaView edges={[]} className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ title: "More like this" }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <PageColumn fill={false}>
          <Text
            numberOfLines={2}
            className="px-4 pb-4 pt-4 font-display-md text-display-md text-text-primary"
          >
            {heading}
          </Text>

          {similar.isError ? (
            <View className="items-center gap-3 px-6 py-10">
              <Ionicons name="alert-circle-outline" size={40} color={theme.error} />
              <Text className="text-center font-body-md text-body-md text-text-secondary">
                {apiErrorMessage(similar.error, "Couldn't load recommendations. Try again.")}
              </Text>
              <PrimaryButton label="Retry" onPress={() => similar.refetch()} />
            </View>
          ) : similar.isLoading ? (
            <View className="flex-row flex-wrap px-4" style={{ gap: POSTER_GRID_GAP }}>
              {SKELETON_KEYS.map((key) => (
                <View key={key} style={{ width: gridCardWidth }}>
                  <PosterCard title="" variant="grid" loading />
                </View>
              ))}
            </View>
          ) : !similar.data || similar.data.length === 0 ? (
            <View className="items-center gap-3 px-6 py-10">
              <Ionicons name="film-outline" size={48} color={theme["text-disabled"]} />
              <Text className="text-center font-body-lg text-body-lg text-text-primary">
                No new matches for this title yet
              </Text>
            </View>
          ) : (
            <View className="flex-row flex-wrap px-4" style={{ gap: POSTER_GRID_GAP }}>
              {similar.data.map((card) => (
                <View key={`${card.media_type}-${card.id}`} style={{ width: gridCardWidth }}>
                  <PosterCard
                    posterUrl={posterUrl(card.poster_path)}
                    title={card.title}
                    variant="grid"
                    mediaType={card.media_type}
                    onPress={() => router.push(`/movie/${card.media_type}/${card.id}`)}
                  />
                  <Text
                    numberOfLines={1}
                    className="mt-1.5 font-body-sm text-body-sm text-text-primary"
                  >
                    {card.title}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </PageColumn>
      </ScrollView>
    </SafeAreaView>
  );
}
