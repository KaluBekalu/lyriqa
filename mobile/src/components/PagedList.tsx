import type { QueryKey } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { ActivityIndicator, FlatList, StyleSheet } from "react-native";

import type { Page } from "@/api/catalog";
import { usePagedList } from "@/hooks/usePagedList";
import { colors, space } from "@/theme/tokens";

import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { Rule } from "./Rule";

type Props<T> = {
  queryKey: QueryKey;
  fetchPage: (cursor?: string) => Promise<Page<T>>;
  keyExtractor: (item: T) => string;
  renderItem: (item: T) => ReactElement;
  emptyText: string;
  /** Client-side narrowing of the loaded items (A→Z filter). */
  filter?: (item: T) => boolean;
  ListHeaderComponent?: ReactElement;
};

export function PagedList<T>({
  queryKey,
  fetchPage,
  keyExtractor,
  renderItem,
  emptyText,
  filter,
  ListHeaderComponent,
}: Props<T>) {
  const { items, fetchNext, isFetchingNext, status, error, refetch } = usePagedList(queryKey, fetchPage);
  const shown = filter ? items.filter(filter) : items;

  if (status === "error") return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <FlatList
      testID="paged-list"
      data={shown}
      keyExtractor={keyExtractor}
      renderItem={({ item }) => renderItem(item)}
      onEndReached={fetchNext}
      onEndReachedThreshold={0.5}
      ItemSeparatorComponent={Rule}
      ListHeaderComponent={ListHeaderComponent}
      keyboardShouldPersistTaps="handled"
      ListFooterComponent={
        isFetchingNext || status === "pending" ? (
          <ActivityIndicator color={colors.accent} style={styles.spinner} />
        ) : undefined
      }
      ListEmptyComponent={status === "success" ? <EmptyState text={emptyText} /> : undefined}
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  spinner: { paddingVertical: space.lg },
  content: { paddingBottom: space.xxl },
});
