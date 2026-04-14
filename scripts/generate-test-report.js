// scripts/generate-test-report.js
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class TestReportGenerator {
  constructor() {
    this.report = {
      timestamp: new Date().toISOString(),
      summary: {
        totalTests: 0,
        passed: 0,
        failed: 0,
        skipped: 0,
        coverage: 0,
      },
      testSuites: [],
      performanceMetrics: {},
      securityFindings: [],
      accessibilityViolations: [],
      recommendations: [],
    };
  }

  async generateReport() {
    console.log('📊 Generating Comprehensive Test Report...');
    
    await this.collectUnitTestResults();
    await this.collectIntegrationTestResults();
    await this.collectE2ETestResults();
    await this.collectCoverageData();
    await this.collectPerformanceMetrics();
    await this.collectSecurityFindings();
    await this.collectAccessibilityData();
    
    this.generateSummary();
    this.generateRecommendations();
    
    await this.saveReport();
    this.printSummary();
    
    return this.report;
  }

  async collectUnitTestResults() {
    try {
      const result = execSync('npm test -- --json', { encoding: 'utf8' });
      const data = JSON.parse(result);
      
      this.report.testSuites.push({
        type: 'unit',
        results: data,
      });
      
      this.report.summary.totalTests += data.numTotalTests;
      this.report.summary.passed += data.numPassedTests;
      this.report.summary.failed += data.numFailedTests;
    } catch (error) {
      console.error('Error collecting unit test results:', error.message);
    }
  }

  async collectCoverageData() {
    try {
      const coveragePath = path.join(__dirname, '../coverage/coverage-summary.json');
      if (fs.existsSync(coveragePath)) {
        const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
        
        this.report.summary.coverage = coverage.total.statements.pct;
        
        // Identify low coverage areas
        Object.entries(coverage).forEach(([file, stats]) => {
          if (file !== 'total' && stats.statements.pct < 80) {
            this.report.recommendations.push(
              `Improve test coverage for ${file}: ${stats.statements.pct}%`
            );
          }
        });
      }
    } catch (error) {
      console.error('Error collecting coverage data:', error.message);
    }
  }

  generateRecommendations() {
    // Performance recommendations
    if (this.report.performanceMetrics.pageLoadTime > 3000) {
      this.report.recommendations.push(
        'Optimize page load time (currently > 3 seconds)'
      );
    }

    if (this.report.summary.coverage < 80) {
      this.report.recommendations.push(
        `Increase test coverage from ${this.report.summary.coverage}% to 80%`
      );
    }

    if (this.report.summary.failed > 0) {
      this.report.recommendations.push(
        `Fix ${this.report.summary.failed} failing tests`
      );
    }

    if (this.report.securityFindings.length > 0) {
      this.report.recommendations.push(
        `Address ${this.report.securityFindings.length} security findings`
      );
    }

    if (this.report.accessibilityViolations.length > 0) {
      this.report.recommendations.push(
        `Fix ${this.report.accessibilityViolations.length} accessibility violations`
      );
    }
  }

  async saveReport() {
    const reportDir = path.join(__dirname, '../test-reports');
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    const reportPath = path.join(reportDir, `test-report-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(this.report, null, 2));
    
    // Generate HTML report
    await this.generateHTMLReport(reportPath);
    
    console.log(`✅ Test report saved: ${reportPath}`);
  }

  printSummary() {
    console.log('\n📋 TEST REPORT SUMMARY');
    console.log('=' .repeat(50));
    console.log(`Total Tests: ${this.report.summary.totalTests}`);
    console.log(`Passed: ${this.report.summary.passed}`);
    console.log(`Failed: ${this.report.summary.failed}`);
    console.log(`Skipped: ${this.report.summary.skipped}`);
    console.log(`Coverage: ${this.report.summary.coverage}%`);
    console.log('\n🔧 RECOMMENDATIONS:');
    this.report.recommendations.forEach((rec, index) => {
      console.log(`${index + 1}. ${rec}`);
    });
  }
}

// Run report generation
if (require.main === module) {
  const generator = new TestReportGenerator();
  generator.generateReport().catch(console.error);
}

module.exports = TestReportGenerator;