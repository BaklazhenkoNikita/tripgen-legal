'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import InputBase from '@mui/material/InputBase';
import { alpha } from '@mui/material/styles';
import { ArrowRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { tgShadow } from '@/theme/shadows';

/**
 * Hero quick-start — unified search capsule (name a place → get a plan)
 * directly in the marketing hero. Deep-links into the trip builder prefilled.
 */
export function HeroQuickStart() {
  const router = useRouter();
  const [dest, setDest] = useState('');

  const go = () => {
    const d = dest.trim();
    router.push(d ? `/trip?new=1&destination=${encodeURIComponent(d)}` : '/trip?new=1');
  };

  return (
    <Box
      component="form"
      onSubmit={(e: React.FormEvent) => {
        e.preventDefault();
        go();
      }}
      sx={{
        mt: 4,
        maxWidth: 540,
        mx: { xs: 'auto', md: 0 },
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'stretch', sm: 'center' },
        gap: { xs: 1.25, sm: 1 },
        p: { xs: 0, sm: 0.75 },
        pl: { xs: 0, sm: 2.25 },
        borderRadius: { xs: 0, sm: 999 },
        border: { xs: 'none', sm: '1px solid' },
        borderColor: 'divider',
        bgcolor: { xs: 'transparent', sm: 'background.paper' },
        boxShadow: (t) => ({ xs: 'none', sm: tgShadow(t, 'cardHover') }),
        transition: 'border-color 180ms ease, box-shadow 180ms ease',
        '&:focus-within': {
          borderColor: { sm: 'primary.main' },
          boxShadow: (t) => ({
            xs: 'none',
            sm: `0 0 0 3px ${alpha(t.palette.primary.main, 0.14)}, ${tgShadow(t, 'cardHover')}`,
          }),
        },
      }}
    >
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          px: { xs: 2, sm: 0 },
          py: { xs: 1.25, sm: 0.5 },
          borderRadius: { xs: 999, sm: 0 },
          border: { xs: '1px solid', sm: 'none' },
          borderColor: 'divider',
          bgcolor: { xs: 'background.paper', sm: 'transparent' },
        }}
      >
        <Box component="span" sx={{ display: 'inline-flex', flexShrink: 0, color: 'primary.main' }}>
          <MapPin size={18} aria-hidden />
        </Box>
        <InputBase
          value={dest}
          onChange={(e) => setDest(e.target.value)}
          placeholder="Where to? e.g. Kyoto, Japan"
          inputProps={{ 'aria-label': 'Destination' }}
          fullWidth
          sx={{
            fontSize: '0.975rem',
            color: 'text.primary',
            '& input::placeholder': { color: 'text.disabled', opacity: 1 },
          }}
        />
      </Box>
      <Box sx={{ flexShrink: 0 }}>
        <Button type="submit" size="lg" iconRight={<ArrowRight size={16} />} fullWidth>
          Plan my trip
        </Button>
      </Box>
    </Box>
  );
}
