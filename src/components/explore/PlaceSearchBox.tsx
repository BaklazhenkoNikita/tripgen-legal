'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import InputBase from '@mui/material/InputBase';
import Paper from '@mui/material/Paper';
import { alpha } from '@mui/material/styles';
import { tgShadow } from '@/theme/shadows';
import { textScale } from '@/theme/standards';
import { useSearchSuggest } from '@/hooks/useSearchSuggest';
import { entityLabel } from '@/lib/map/categoryColors';
import { FeedItemDrawer } from '@/components/explore/FeedItemDrawer';
import type { FeedItem } from '@/hooks/useHomeFeed';
import type { ItemSuggestion } from '@/types/search';

interface Props {
  /** Search inside this city. Without one, only `onSearch` is available. */
  city: string | null;
  /** `nav` = compact pill in a bar, `page` = full-width field on a page. */
  size?: 'nav' | 'page';
  placeholder?: string;
  /** The search currently shown, so the field reflects it. */
  query?: string | null;
  onSearch: (query: string) => void;
  onCategory?: (category: string) => void;
}

function toFeedItem({ entity_type, ...item }: ItemSuggestion, city: string | null): FeedItem {
  return { item: { ...item, ...(city ? { city } : {}) }, score: 1, entity_type };
}

/** Search field with suggestions while typing. A suggested place opens right
 *  here; Enter (or the last row) asks for everything that fits. */
export function PlaceSearchBox({
  city,
  size = 'nav',
  placeholder,
  query = null,
  onSearch,
  onCategory,
}: Props) {
  const [value, setValue] = useState(query ?? '');
  const [open, setOpen] = useState(false);
  const [openItem, setOpenItem] = useState<FeedItem | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const page = size === 'page';

  useEffect(() => setValue(query ?? ''), [query]);

  const { data } = useSearchSuggest(open ? value : '', city);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const typed = value.trim();
  const categories = city && onCategory ? (data?.categories ?? []) : [];
  const items = city ? (data?.items ?? []) : [];

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (typed.length < 2) return;
    setOpen(false);
    onSearch(typed);
  };

  return (
    <Box
      ref={wrapRef}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
      }}
      sx={{ position: 'relative', width: page ? '100%' : undefined, maxWidth: page ? 560 : undefined }}
    >
      <Box component="form" role="search" onSubmit={submit} sx={{ position: 'relative' }}>
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            left: page ? 16 : 12,
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
            color: 'text.secondary',
            display: 'inline-flex',
            zIndex: 1,
          }}
        >
          <Search size={page ? 18 : 16} />
        </Box>
        <InputBase
          type="search"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder ?? (city ? `Search in ${city}…` : 'Search activities…')}
          inputProps={{
            'aria-label': city ? `Search in ${city}` : 'Search',
            autoComplete: 'off',
            enterKeyHint: 'search',
          }}
          sx={{
            height: page ? 48 : 36,
            width: page ? '100%' : 224,
            borderRadius: 999,
            border: (t) => `1px solid ${t.palette.divider}`,
            bgcolor: 'background.paper',
            pl: page ? 6 : 4.5,
            pr: page ? 2 : 1.5,
            // 16px on phones: anything smaller makes iOS zoom the page on focus.
            fontSize: page ? { xs: 16, sm: 15 } : 14,
            color: 'text.primary',
            transition: 'width 200ms, border-color 200ms, box-shadow 200ms',
            '&:focus-within': {
              width: page ? '100%' : 288,
              borderColor: 'primary.main',
              boxShadow: (t) => `0 0 0 3px ${alpha(t.palette.primary.main, 0.2)}`,
            },
          }}
        />
      </Box>

      {open && typed.length >= 2 && city ? (
        <Paper
          elevation={0}
          aria-label="Search suggestions"
          sx={{
            position: 'absolute',
            left: 0,
            top: page ? 56 : 44,
            zIndex: (t) => t.zIndex.modal,
            maxHeight: 416,
            width: page ? '100%' : 320,
            overflowY: 'auto',
            borderRadius: 2,
            border: (t) => `1px solid ${t.palette.divider}`,
            bgcolor: 'background.paper',
            p: 1,
            boxShadow: (t) => tgShadow(t, 'dropdown'),
          }}
        >
          {items.length > 0 ? (
            <Group title="Places">
              {items.map((it) => (
                <Row
                  key={it._id}
                  onClick={() => {
                    setOpen(false);
                    setOpenItem(toFeedItem(it, city));
                  }}
                >
                  <Thumb url={it.images?.[0]?.url} />
                  <Box component="span" sx={{ minWidth: 0, flex: 1 }}>
                    <Box
                      component="span"
                      sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {it.name}
                    </Box>
                    <Box component="span" sx={{ ...textScale.meta, display: 'block', color: 'text.secondary' }}>
                      {entityLabel(it.entity_type)}
                      {typeof it.price_from === 'number' ? ` · from ${it.currency ?? '$'} ${it.price_from}` : ''}
                    </Box>
                  </Box>
                </Row>
              ))}
            </Group>
          ) : null}

          {categories.length > 0 ? (
            <Group title="Categories">
              {categories.map((c) => (
                <Row
                  key={c.name}
                  onClick={() => {
                    setValue('');
                    setOpen(false);
                    onCategory?.(c.name);
                  }}
                >
                  <Box component="span" sx={{ flex: 1 }}>{c.label}</Box>
                  <Box component="span" sx={{ ...textScale.meta, color: 'text.secondary' }}>{c.count}</Box>
                </Row>
              ))}
            </Group>
          ) : null}

          <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
            <Row onClick={() => submit()}>
              <Box component="span" sx={{ flex: 1, minWidth: 0, fontWeight: 600, color: 'primary.main' }}>
                Everything for “{typed}”
              </Box>
              <Box component="span" aria-hidden sx={{ display: 'inline-flex', color: 'primary.main' }}>
                <ArrowRight size={16} />
              </Box>
            </Row>
          </Box>
        </Paper>
      ) : null}

      <FeedItemDrawer item={openItem} city={city} onClose={() => setOpenItem(null)} />
    </Box>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box sx={{ mb: 1 }}>
      <Box sx={{ ...textScale.meta, px: 1, pb: 0.5, fontWeight: 600, color: 'text.secondary' }}>{title}</Box>
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>{children}</Box>
    </Box>
  );
}

function Row({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <Box component="li">
      <ButtonBase
        onClick={onClick}
        sx={{
          display: 'flex',
          width: '100%',
          minHeight: 44,
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 1.5,
          borderRadius: 1,
          px: 1,
          py: 0.75,
          textAlign: 'left',
          fontFamily: 'inherit',
          fontSize: 14,
          lineHeight: 1.35,
          color: 'text.primary',
          '&:hover, &:focus-visible': { bgcolor: 'action.hover' },
        }}
      >
        {children}
      </ButtonBase>
    </Box>
  );
}

function Thumb({ url }: { url?: string }) {
  const box = { height: 40, width: 40, flexShrink: 0, borderRadius: 1, bgcolor: 'action.hover' };
  return url ? (
    <Box component="img" src={url} alt="" loading="lazy" sx={{ ...box, objectFit: 'cover' }} />
  ) : (
    <Box component="span" sx={box} />
  );
}
