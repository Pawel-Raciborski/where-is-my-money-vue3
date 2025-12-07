# Konfiguracja bazy danych Supabase

Aby aplikacja działała poprawnie, musisz utworzyć dwie tabele w bazie danych Supabase.

## Instrukcja

1. Przejdź do swojego projektu w [Supabase Dashboard](https://app.supabase.com)
2. Otwórz zakładkę **SQL Editor**
3. Skopiuj i uruchom poniższy kod SQL

## Kod SQL do wykonania

```sql
-- Tworzenie tabeli grup
CREATE TABLE IF NOT EXISTS groups (
  id text PRIMARY KEY,
  name text NOT NULL,
  owner_name text NOT NULL,
  participants text[] NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Tworzenie tabeli wydatków
CREATE TABLE IF NOT EXISTS expenses (
  id text PRIMARY KEY,
  group_id text NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  title text NOT NULL,
  amount numeric NOT NULL,
  payer text NOT NULL,
  participants text[] NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Indeks dla szybszego wyszukiwania wydatków po group_id
CREATE INDEX IF NOT EXISTS idx_expenses_group_id ON expenses(group_id);

-- Włączenie Row Level Security (RLS)
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Polityki RLS dla tabeli groups
-- Każdy może przeglądać grupy (do których ma link)
CREATE POLICY "Anyone can view groups"
  ON groups
  FOR SELECT
  TO anon
  USING (true);

-- Każdy może tworzyć grupy
CREATE POLICY "Anyone can create groups"
  ON groups
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Każdy może aktualizować grupy (np. dodawać uczestników)
CREATE POLICY "Anyone can update groups"
  ON groups
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Polityki RLS dla tabeli expenses
-- Każdy może przeglądać wydatki
CREATE POLICY "Anyone can view expenses"
  ON expenses
  FOR SELECT
  TO anon
  USING (true);

-- Każdy może dodawać wydatki
CREATE POLICY "Anyone can create expenses"
  ON expenses
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Każdy może usuwać wydatki
CREATE POLICY "Anyone can delete expenses"
  ON expenses
  FOR DELETE
  TO anon
  USING (true);
```

## Uwaga o bezpieczeństwie

Aplikacja jest zaprojektowana tak, aby działała bez logowania - każdy kto ma link do grupy może ją przeglądać i edytować. To jest zamierzony projekt aplikacji do prostych rozliczeń grupowych.

Jeśli potrzebujesz większego bezpieczeństwa, możesz:
- Dodać system uwierzytelniania
- Zmodyfikować polityki RLS, aby wymagały uwierzytelnienia
- Dodać weryfikację właściciela grupy

## Po wykonaniu

Po uruchomieniu powyższego kodu SQL, Twoja aplikacja będzie w pełni funkcjonalna i będzie można:
- Tworzyć grupy
- Udostępniać linki do grup
- Dodawać uczestników i wydatki
- Każdy z linkiem będzie mógł zobaczyć grupę i jej dane
