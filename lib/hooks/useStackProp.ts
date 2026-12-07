import { useQuery } from '@tanstack/react-query';
import { fetchStackPropCard } from '../api/stackProp';

// The card changes when Stack & Prop's runs publish (a few times a day) and as games are graded, so five minutes is plenty.
export function useStackPropCard() {
  return useQuery({
    queryKey: ['stack_prop_card'],
    queryFn: () => fetchStackPropCard(3),
    refetchInterval: 5 * 60_000,
    staleTime: 60_000,
    retry: 1,
  });
}
