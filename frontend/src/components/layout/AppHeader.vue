<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { setLocale, SUPPORTED_LOCALES } from '@/i18n'
import { useTheme } from '@/composables/useTheme'
import { Sun, Moon, Languages, Check } from 'lucide-vue-next'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const { t, locale } = useI18n()
const { theme, toggleTheme } = useTheme()
</script>

<template>
  <header class="flex items-center justify-between pb-4 border-b border-border mb-2">
      <!-- Logo & Title -->
      <div class="flex items-center gap-2">
        <div
          class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm"
        >
          J
        </div>
        <div class="flex flex-col leading-tight">
          <span class="font-semibold text-foreground text-sm">
            {{ t('app.title') }}
          </span>
          <span class="text-[10px] text-muted-foreground">
            {{ t('app.subtitle') }}
          </span>
        </div>
      </div>

      <!-- Controls -->
      <div class="flex items-center gap-1">
        <!-- Language Selector -->
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <button
              id="language-toggle"
              class="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              :title="t('nav.language')"
            >
              <Languages class="h-4 w-4" />
              <span class="sr-only">{{ t('nav.language') }}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="min-w-[150px]">
            <DropdownMenuItem
              @click="setLocale('en')"
              class="cursor-pointer flex items-center justify-between pr-3 py-2"
            >
              <div class="flex items-center gap-2.5">
                <img src="https://flagcdn.com/w20/us.png" alt="US" class="h-3.5 w-5 rounded-[2px] object-cover shadow-sm" />
                <span>English</span>
              </div>
              <Check v-if="locale === 'en'" class="h-4 w-4 text-primary shrink-0 ml-3" />
            </DropdownMenuItem>
            <DropdownMenuItem
              @click="setLocale('fr')"
              class="cursor-pointer flex items-center justify-between pr-3 py-2"
            >
              <div class="flex items-center gap-2.5">
                <img src="https://flagcdn.com/w20/fr.png" alt="FR" class="h-3.5 w-5 rounded-[2px] object-cover shadow-sm" />
                <span>Français</span>
              </div>
              <Check v-if="locale === 'fr'" class="h-4 w-4 text-primary shrink-0 ml-3" />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <!-- Theme Toggle -->
        <button
          id="theme-toggle"
          class="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          :title="t('nav.theme')"
          @click="toggleTheme"
        >
          <Sun v-if="theme === 'dark'" class="h-4 w-4" />
          <Moon v-else class="h-4 w-4" />
          <span class="sr-only">{{ t('nav.theme') }}</span>
        </button>
      </div>
  </header>
</template>
