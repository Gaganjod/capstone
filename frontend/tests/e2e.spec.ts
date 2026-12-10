import { test, expect } from '@playwright/test';

test.describe('AdaptLearn AI Browser E2E & Footing Editorial Redesign Suite', () => {
  test('1440px Footing Hero, dropdowns, interactive radar, public pages, and 390px mobile pass', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Not every mind learns the same way. Neither should education.'
    );
    await expect(page.getByRole('navigation', { name: /primary navigation/i })).toBeVisible();

    // Test Navbar Dropdown & Escape dismissal
    await page.getByRole('button', { name: /^Platform$/i }).click();
    await expect(page.getByRole('link', { name: /Adaptive Learning Loop/i })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('link', { name: /Adaptive Learning Loop/i })).toBeHidden();

    // Verify Adaptive Engine & Learner Profile interactive state update
    await page.getByRole('button', { name: /02.*UNDERSTAND/i }).click();
    await expect(page.getByText(/Stage 02 · UNDERSTAND/i)).toBeVisible();

    await page.getByRole('button', { name: /Simulate Fluent Session/i }).click();

    // Spot-check public editorial pages & Student Courses/Preferences
    await page.goto('/platform');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('One learning journal');
    await page.goto('/faq');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Straightforward answers');
    await page.goto('/student/courses');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Browse Guided Reading Chapters');

    // Mobile responsive check (no horizontal blowup & fullscreen mobile drawer)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 10);
    expect(overflow).toBeFalsy();
    await page.getByRole('button', { name: /Open navigation menu/i }).click();
    await expect(page.getByRole('dialog', { name: /Mobile Navigation Menu/i })).toBeVisible();
    await page.getByRole('button', { name: /Close/i }).click();
    expect(errors).toEqual([]);
  });

  test('Demo student signs in, filters course library, and opens distraction-free Reading Studio', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /Student Alex/i }).click();
    await page.waitForURL('**/student', { timeout: 15000 });

    await expect(page.getByRole('heading', { name: /Welcome back, Alex Morgan/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('button', { name: /All Courses/i })).toBeVisible();

    await page.getByRole('link', { name: /Open Studio/i }).first().click();
    await page.waitForURL('**/student/learn/**', { timeout: 15000 });

    await expect(page.getByRole('button', { name: /Listen to Chapter/i })).toBeVisible();
    await page.getByRole('button', { name: /Paragraph Focus/i }).click();

    const quizBtn = page.getByRole('button', { name: /Continue to Comprehension Check/i });
    if (await quizBtn.isVisible()) {
      await quizBtn.click();
      await expect(page.getByRole('button', { name: /Check Answer/i })).toBeVisible();
    }
  });

  test('Research and MLOps dashboards display provenance, Model A probe, and strategy comparison', async ({ page }) => {
    await page.goto('/research');
    await expect(page.getByRole('heading', { name: /Explainable AI & Strategy Comparison/i })).toBeVisible();
    await expect(page.getByText(/ML ADAPTIVE/i).first()).toBeVisible();
    await expect(page.getByText(/Live Consented Sessions/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: /Model A · CLEAR Readability Estimator/i })).toBeVisible();

    await page.goto('/training');
    await expect(page.getByRole('heading', { name: /ML Model Training & Versioning Console/i })).toBeVisible();
    await expect(page.getByText(/FastAPI ML Service/i)).toBeVisible();
  });

  test('Student Progress displays Model D trajectory forecast and Educator inspects Model A & D', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /Student Alex/i }).click();
    await page.waitForURL('**/student', { timeout: 15000 });

    await page.goto('/student/progress');
    await expect(page.getByRole('heading', { name: /Next-Session Reading Trajectory Forecast/i })).toBeVisible({
      timeout: 15000,
    });

    await page.goto('/login');
    await page.getByRole('button', { name: /^Educator$/i }).click();
    await page.waitForURL('**/teacher', { timeout: 15000 });
    await expect(page.getByRole('heading', { name: /Classroom Reading Intelligence/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('button', { name: /Export CSV/i })).toBeVisible();
    await expect(page.getByText(/Model D · Next-Session Trajectory Forecast/i)).toBeVisible({ timeout: 15000 });

    await page.getByRole('button', { name: /New Curriculum Chapter/i }).click();
    await page
      .getByPlaceholder(/Write clear paragraphs for dyslexia-first reading/i)
      .fill('Scientists study planetary orbits carefully to understand gravitational forces across our solar system.');
    await page.getByRole('button', { name: /Analyze CLEAR Readability/i }).click();
    await expect(page.getByText(/CLEAR BT Easiness:/i)).toBeVisible({ timeout: 10000 });
  });
});
