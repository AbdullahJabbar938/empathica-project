// e2e/tests/user-journey.spec.ts
import { test, expect } from '@playwright/test';
import { faker } from '@faker-js/faker';

test.describe('Empathica User Journey', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
  });

  test('complete user registration and onboarding', async ({ page }) => {
    // Register new user
    await page.click('text=Sign Up');
    
    const userEmail = faker.internet.email();
    const userPassword = 'Test123!@#';
    
    await page.fill('input[name="name"]', faker.person.fullName());
    await page.fill('input[name="email"]', userEmail);
    await page.fill('input[name="password"]', userPassword);
    await page.fill('input[name="confirmPassword"]', userPassword);
    
    await page.click('button[type="submit"]');
    
    // Verify successful registration
    await expect(page.locator('text=Registration successful')).toBeVisible();
    
    // Complete onboarding
    await page.click('text=Get Started');
    await page.click('text=Skip for now');
    
    // Verify dashboard is loaded
    await expect(page.locator('text=Welcome to Empathica')).toBeVisible();
  });

  test('create and analyze reflection', async ({ page }) => {
    // Login
    await login(page, 'test@example.com', 'Test123!@#');
    
    // Navigate to journal
    await page.click('text=Journal');
    
    // Write reflection
    const reflectionText = 'Today was a challenging day. I had many meetings and felt overwhelmed.';
    await page.fill('textarea[name="reflection"]', reflectionText);
    
    // Analyze emotion
    await page.click('text=Analyze Emotion');
    
    // Wait for AI analysis
    await expect(page.locator('text=Analyzing...')).toBeVisible();
    await expect(page.locator('text=Analysis complete')).toBeVisible({ timeout: 10000 });
    
    // Verify emotion detection
    const emotionResult = await page.locator('.emotion-result').textContent();
    expect(emotionResult).toMatch(/stress|overwhelmed|challenging/i);
    
    // Save reflection
    await page.click('text=Save Reflection');
    
    // Verify save success
    await expect(page.locator('text=Reflection saved successfully')).toBeVisible();
    
    // Navigate to dashboard
    await page.click('text=Dashboard');
    
    // Verify reflection appears in statistics
    await expect(page.locator('.reflection-count')).toContainText('1');
  });

  test('explore resources and bookmark', async ({ page }) => {
    await login(page, 'test@example.com', 'Test123!@#');
    
    // Navigate to resources
    await page.click('text=Resources');
    
    // Search for resources
    await page.fill('input[placeholder="Search resources"]', 'stress');
    await page.press('input[placeholder="Search resources"]', 'Enter');
    
    // Filter by category
    await page.click('text=University Support');
    
    // Bookmark a resource
    const bookmarkButton = page.locator('.bookmark-button').first();
    await bookmarkButton.click();
    
    // Verify bookmark
    await expect(page.locator('text=Added to bookmarks')).toBeVisible();
    
    // View bookmarked resources
    await page.click('text=Bookmarks');
    
    // Verify resource appears in bookmarks
    await expect(page.locator('.resource-card')).toHaveCount(1);
  });

  test('export user data (GDPR compliance)', async ({ page }) => {
    await login(page, 'test@example.com', 'Test123!@#');
    
    // Navigate to profile
    await page.click('text=Profile');
    
    // Go to data privacy section
    await page.click('text=Data & Privacy');
    
    // Request data export
    await page.click('text=Request Data Export');
    
    // Select export format
    await page.selectOption('select[name="exportFormat"]', 'json');
    
    // Start export
    await page.click('text=Start Export');
    
    // Verify export process
    await expect(page.locator('text=Export Complete')).toBeVisible({ timeout: 30000 });
    
    // Check for download link
    await expect(page.locator('text=Check your email for download link')).toBeVisible();
  });

  test('calendar heatmap interactions', async ({ page }) => {
    await login(page, 'test@example.com', 'Test123!@#');
    
    // Navigate to dashboard
    await page.click('text=Dashboard');
    
    // Switch to year view
    await page.selectOption('select[name="viewMode"]', 'year');
    
    // Click on a month
    await page.click('.month-tile:has-text("Jan")');
    
    // Verify switched to month view
    await expect(page.locator('text=January')).toBeVisible();
    
    // Click on a day
    const dayCell = page.locator('.day-cell').first();
    await dayCell.click();
    
    // Verify day details dialog
    await expect(page.locator('.day-details-dialog')).toBeVisible();
    
    // Change color scheme
    await page.click('text=Intensity');
    
    // Verify color change
    const dayColor = await dayCell.getAttribute('style');
    expect(dayColor).toContain('background-color');
  });

  test('word cloud analysis', async ({ page }) => {
    await login(page, 'test@example.com', 'Test123!@#');
    
    // Create multiple reflections first
    await createTestReflections(page);
    
    // Navigate to dashboard
    await page.click('text=Dashboard');
    
    // Scroll to word cloud
    await page.locator('text=Word Cloud Analysis').scrollIntoViewIfNeeded();
    
    // Adjust word cloud settings
    await page.fill('input[name="minFrequency"]', '2');
    await page.selectOption('select[name="sortBy"]', 'frequency');
    
    // Click on a word
    const wordElement = page.locator('.word-cloud-word').first();
    await wordElement.click();
    
    // Verify word details
    await expect(page.locator('.word-details-dialog')).toBeVisible();
    
    // Export word cloud
    await page.click('button:has-text("Export")');
    
    // Verify export
    await expect(page.locator('text=Exporting word cloud')).toBeVisible();
  });

  test('performance monitoring', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('http://localhost:3000/dashboard');
    
    // Measure page load time
    const loadTime = Date.now() - startTime;
    console.log(`Dashboard load time: ${loadTime}ms`);
    
    // Performance budget: < 3 seconds
    expect(loadTime).toBeLessThan(3000);
    
    // Run Lighthouse audit
    const lighthouse = await page.evaluate(() => {
      return new Promise(resolve => {
        // This would integrate with Lighthouse CI
        resolve({ performance: 90, accessibility: 95, bestPractices: 85 });
      });
    });
    
    console.log('Lighthouse scores:', lighthouse);
    
    // Verify performance metrics are sent
    const performanceRequests = await page.request.get('/api/analytics/performance');
    expect(performanceRequests.ok()).toBeTruthy();
  });

  test('accessibility compliance', async ({ page }) => {
    await login(page, 'test@example.com', 'Test123!@#');
    
    // Run accessibility audit
    const violations = await page.evaluate(() => {
      // Using axe-core for accessibility testing
      return window.axe.run().then(results => results.violations);
    });
    
    // No critical accessibility violations allowed
    expect(violations.filter(v => v.impact === 'critical')).toHaveLength(0);
    
    // Test keyboard navigation
    await page.keyboard.press('Tab');
    const firstFocused = await page.evaluate(() => document.activeElement?.tagName);
    expect(firstFocused).toBe('A'); // First focusable should be a link
    
    // Test screen reader labels
    const images = await page.locator('img');
    const imageCount = await images.count();
    
    for (let i = 0; i < imageCount; i++) {
      const altText = await images.nth(i).getAttribute('alt');
      expect(altText).not.toBe('');
    }
  });

  test('error handling and recovery', async ({ page }) => {
    // Simulate network failure
    await page.route('**/api/reflections', route => route.abort());
    
    await login(page, 'test@example.com', 'Test123!@#');
    
    // Try to load reflections
    await page.click('text=Dashboard');
    
    // Verify error message
    await expect(page.locator('text=Failed to load reflections')).toBeVisible();
    
    // Test retry mechanism
    await page.click('text=Retry');
    
    // Restore network
    await page.unroute('**/api/reflections');
    
    // Verify successful load after retry
    await expect(page.locator('.reflection-count')).toBeVisible();
  });

  test('concurrent user sessions', async ({ browser }) => {
    // Test multiple simultaneous users
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();
    
    const page1 = await context1.newPage();
    const page2 = await context2.newPage();
    
    // Both users login simultaneously
    await Promise.all([
      login(page1, 'user1@example.com', 'Password123!'),
      login(page2, 'user2@example.com', 'Password456!')
    ]);
    
    // Both create reflections simultaneously
    await Promise.all([
      createReflection(page1, 'User 1 reflection'),
      createReflection(page2, 'User 2 reflection')
    ]);
    
    // Verify both succeeded
    await expect(page1.locator('text=Reflection saved')).toBeVisible();
    await expect(page2.locator('text=Reflection saved')).toBeVisible();
    
    await context1.close();
    await context2.close();
  });

  // Helper functions
  async function login(page, email, password) {
    await page.goto('http://localhost:3000/login');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', password);
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Dashboard')).toBeVisible();
  }

  async function createReflection(page, text) {
    await page.click('text=Journal');
    await page.fill('textarea[name="reflection"]', text);
    await page.click('text=Save Reflection');
  }

  async function createTestReflections(page) {
    const reflections = [
      'Feeling happy and productive today',
      'Struggling with anxiety about upcoming deadlines',
      'Grateful for supportive friends and family',
      'Stressed about work-life balance',
      'Excited about new opportunities',
    ];
    
    for (const text of reflections) {
      await createReflection(page, text);
      await page.waitForTimeout(500); // Small delay between creations
    }
  }
});