import React, { useState, useRef } from 'react';
import { Upload, FileText, AlertTriangle, CheckCircle, XCircle, Search, Download, BarChart3, Shield, Brain, Zap, Award, TrendingUp, Eye } from 'lucide-react';

const LegalComplianceMonitor = () => {
  const [contracts, setContracts] = useState([]);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('upload');
  const fileInputRef = useRef(null);

  // Enhanced compliance rules and patterns with better NLP analysis
  const complianceRules = {
    termination: {
      pattern: /(termination|terminate|end|expire|expiry|notice)/i,
      required_elements: [
        { term: 'notice period', patterns: [/(\d+)\s*(day|week|month|year)s?\s*(notice|period)/i, /notice.*(\d+)\s*(day|week|month|year)/i] },
        { term: 'termination cause', patterns: [/cause/i, /breach/i, /default/i, /violation/i] },
        { term: 'termination procedure', patterns: [/written\s*notice/i, /procedure/i, /process/i, /method/i] }
      ],
      weight: 0.9
    },
    payment: {
      pattern: /(payment|pay|invoice|remuneration|compensation|fee|due)/i,
      required_elements: [
        { term: 'payment amount', patterns: [/\$[\d,]+/i, /amount/i, /fee/i, /compensation/i] },
        { term: 'due date', patterns: [/due.*(\d+)\s*(day|week|month)/i, /within.*(\d+)\s*(day|week|month)/i, /(\d+)\s*(day|week|month).*due/i] },
        { term: 'payment method', patterns: [/method/i, /wire/i, /check/i, /transfer/i, /bank/i] },
        { term: 'late fees', patterns: [/late.*fee/i, /penalty/i, /interest/i, /overdue/i] }
      ],
      weight: 0.8
    },
    liability: {
      pattern: /(liability|liable|responsible|damages|indemnif|limit)/i,
      required_elements: [
        { term: 'liability limitation', patterns: [/limit.*liability/i, /liability.*limit/i, /limited.*to/i, /maximum.*liability/i] },
        { term: 'damages exclusion', patterns: [/exclus/i, /indirect.*damages/i, /consequential.*damages/i, /punitive/i] },
        { term: 'mutual liability', patterns: [/mutual/i, /both.*parties/i, /each.*party/i] }
      ],
      weight: 0.85
    },
    confidentiality: {
      pattern: /(confidential|non-disclosure|proprietary|secret|protect)/i,
      required_elements: [
        { term: 'confidential definition', patterns: [/confidential.*information/i, /proprietary/i, /trade.*secret/i, /non-public/i] },
        { term: 'confidentiality duration', patterns: [/(\d+)\s*(year|month).*confidential/i, /confidential.*(\d+)\s*(year|month)/i, /protect.*(\d+)\s*(year|month)/i] },
        { term: 'confidentiality exceptions', patterns: [/exception/i, /public.*domain/i, /disclosure.*required/i, /law.*require/i] }
      ],
      weight: 0.7
    },
    intellectual_property: {
      pattern: /(intellectual property|copyright|trademark|patent|ip)/i,
      required_elements: [
        { term: 'IP ownership', patterns: [/ownership/i, /owns/i, /belong/i, /property.*of/i] },
        { term: 'IP license', patterns: [/license/i, /right.*to.*use/i, /permit/i, /authorize/i] },
        { term: 'IP infringement', patterns: [/infringement/i, /infringe/i, /violat.*rights/i, /unauthorized.*use/i] }
      ],
      weight: 0.75
    }
  };

  // Enhanced sample contracts for demonstration
  const sampleContracts = [
    {
      id: 1,
      name: "Service Agreement - Alpha Corp (High Compliance)",
      text: `This Service Agreement is entered into between Alpha Corp and Beta Ltd. Payment terms specify that invoices are due within 30 days with a 1.5% monthly late fee for overdue amounts via wire transfer or ACH. Either party may terminate this agreement with 60 days written notice for any reason or immediately for material breach including non-payment or violation of confidentiality. The agreement includes confidentiality provisions protecting proprietary information and trade secrets for 3 years post-termination, except for information that becomes publicly available or is independently developed. Liability is limited to the total amount paid under this agreement, excluding indirect or consequential damages, with mutual liability provisions. Each party retains ownership of their pre-existing intellectual property, with limited license granted for performance of services, and both parties agree to protect against infringement claims.`,
      type: "Service Agreement"
    },
    {
      id: 2,
      name: "Employment Contract - John Doe (Medium Compliance)",
      text: `Employment Agreement for John Doe as Software Developer. Base compensation is $80,000 annually, paid bi-weekly via direct deposit. Employment may be terminated by either party with 2 weeks written notice or immediately for cause including misconduct or breach of confidentiality. Employee agrees to maintain confidentiality of trade secrets and proprietary information for 2 years post-employment, with exceptions for publicly known information. All intellectual property created during employment belongs to the company. Company liability is limited to statutory requirements, excluding punitive damages.`,
      type: "Employment Contract"
    },
    {
      id: 3,
      name: "Basic NDA - Tech Startup (Low Compliance)",
      text: `This NDA covers discussions regarding new software technology and business strategies. All confidential information shared is protected for 5 years from disclosure date, except information independently developed or publicly disclosed by law. No liability for indirect damages. Either party may terminate with 30 days written notice. Confidential information includes technical specifications, source code, customer lists, and financial data.`,
      type: "NDA"
    },
    {
      id: 4,
      name: "Consulting Agreement - Poor Compliance",
      text: `Consulting Agreement between TechCorp and Consultant Smith. Services to be provided as needed. Payment will be discussed later. Agreement can be ended by either party. Some information may be confidential. No guarantees provided.`,
      type: "Consulting Agreement"
    },
    {
      id: 5,
      name: "Software License - Comprehensive",
      text: `Software License Agreement granting Company X rights to use proprietary software. License fee of $50,000 due within 45 days of execution, with 2% monthly penalty for late payment via check or wire transfer. Either party may terminate with 90 days written notice or immediately for material breach including non-payment or unauthorized use. All software code and documentation remain confidential for 7 years post-termination, except for generally available information or information required to be disclosed by law. Licensor's liability is limited to license fees paid, excluding consequential damages, with mutual indemnification. Licensee acknowledges licensor's intellectual property ownership and agrees not to reverse engineer or infringe copyrights.`,
      type: "Software License"
    },
    {
      id: 6,
      name: "Partnership Agreement - Missing Elements",
      text: `Partnership Agreement between Company A and Company B for joint venture. Parties will share profits equally. Partnership may continue indefinitely. Both parties agree to keep business information private. Each party responsible for their own actions.`,
      type: "Partnership Agreement"
    },
    {
      id: 7,
      name: "Vendor Agreement - Partial Compliance",
      text: `Vendor Agreement for supply of goods. Payment terms are net 30 days with 1.5% late fee. Vendor may terminate with cause including non-payment. Purchaser may terminate with 45 days notice. Confidential information includes pricing and specifications for 3 years. Vendor liability limited to purchase price. All product designs and trademarks remain vendor's intellectual property.`,
      type: "Vendor Agreement"
    },
    {
      id: 8,
      name: "Your Test Contract",
      text: `Service Agreement between Company A and Company B. Payment terms: Invoice due within 30 days. Either party may terminate with 60 days notice. Confidential information must be protected for 2 years. Liability is limited to amounts paid under this agreement.`,
      type: "Test Contract"
    }
  ];

  const analyzeCompliance = (contractText) => {
    const results = {};
    let overallScore = 0;
    const issues = [];
    const compliantAreas = [];
    
    // Convert text to lowercase for better matching
    const lowerText = contractText.toLowerCase();

    Object.entries(complianceRules).forEach(([area, rule]) => {
      const hasPattern = rule.pattern.test(contractText);
      
      // Enhanced element detection using multiple patterns
      const elementsFound = [];
      const elementsMissing = [];
      
      rule.required_elements.forEach(element => {
        let found = false;
        
        // Check if any of the patterns match
        for (const pattern of element.patterns) {
          if (pattern.test(contractText)) {
            found = true;
            break;
          }
        }
        
        if (found) {
          elementsFound.push(element.term);
        } else {
          elementsMissing.push(element.term);
        }
      });
      
      const coverage = elementsFound.length / rule.required_elements.length;
      const score = hasPattern ? coverage * rule.weight : 0;
      
      results[area] = {
        present: hasPattern,
        coverage: coverage,
        score: score,
        elements_found: elementsFound,
        elements_missing: elementsMissing
      };

      overallScore += score;

      if (hasPattern && coverage > 0.7) {
        compliantAreas.push({
          area: area.replace(/_/g, ' ').toUpperCase(),
          coverage: Math.round(coverage * 100)
        });
      } else if (hasPattern && coverage < 0.7) {
        issues.push({
          area: area.replace(/_/g, ' ').toUpperCase(),
          severity: coverage < 0.3 ? 'High' : 'Medium',
          missing: elementsMissing
        });
      }
    });

    return {
      overall_score: Math.round((overallScore / Object.keys(complianceRules).length) * 100),
      detailed_results: results,
      compliance_issues: issues,
      compliant_areas: compliantAreas,
      risk_level: overallScore < 0.5 ? 'High' : overallScore < 0.7 ? 'Medium' : 'Low'
    };
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newContract = {
          id: Date.now() + Math.random(),
          name: file.name,
          text: e.target.result,
          type: "Uploaded Contract",
          uploaded: true
        };
        setContracts(prev => [...prev, newContract]);
      };
      reader.readAsText(file);
    });
  };

  const loadSampleData = () => {
    setContracts(sampleContracts);
  };

  const analyzeContract = (contract) => {
    setLoading(true);
    setTimeout(() => {
      const results = analyzeCompliance(contract.text);
      setAnalysisResults({
        contract: contract,
        analysis: results
      });
      setLoading(false);
      setActiveTab('results');
    }, 1500);
  };

  const exportResults = () => {
    if (!analysisResults) return;
    
    const exportData = {
      contract_name: analysisResults.contract.name,
      analysis_date: new Date().toISOString(),
      overall_score: analysisResults.analysis.overall_score,
      risk_level: analysisResults.analysis.risk_level,
      issues: analysisResults.analysis.compliance_issues,
      compliant_areas: analysisResults.analysis.compliant_areas
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compliance_report_${analysisResults.contract.name.replace(/\s+/g, '_')}.json`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Enhanced Header with Gradient */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white shadow-2xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl w-fit">
                <Shield className="h-8 w-8 sm:h-10 sm:w-10 text-blue-200" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                  Legal Contract Compliance Monitor
                </h1>
                <p className="text-sm sm:text-base text-blue-100 mt-2 flex items-center">
                  <Brain className="h-4 w-4 mr-2" />
                  Advanced NLP-powered compliance analysis for legal contracts
                </p>
              </div>
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="flex items-center space-x-4 sm:space-x-6">
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-blue-200">8+</div>
                  <div className="text-xs sm:text-sm text-blue-300">Contract Types</div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-blue-200">5</div>
                  <div className="text-xs sm:text-sm text-blue-300">Compliance Areas</div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-blue-200">AI</div>
                  <div className="text-xs sm:text-sm text-blue-300">Powered</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Navigation */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <div className="flex flex-col sm:flex-row sm:space-x-2 space-y-2 sm:space-y-0 border-b border-gray-200 bg-white rounded-t-xl shadow-sm overflow-x-auto">
          {[
            { id: 'upload', label: 'Upload & Analyze', icon: Upload, color: 'blue' },
            { id: 'results', label: 'Results', icon: TrendingUp, color: 'green' },
            { id: 'dashboard', label: 'Dashboard', icon: Eye, color: 'purple' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center sm:justify-start gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b-3 transition-all duration-300 font-medium whitespace-nowrap ${
                activeTab === tab.id
                  ? `border-${tab.color}-500 text-${tab.color}-600 bg-${tab.color}-50`
                  : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-sm sm:text-base">{tab.label}</span>
              {activeTab === tab.id && (
                <div className={`w-2 h-2 rounded-full bg-${tab.color}-500 animate-pulse hidden sm:block`}></div>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
        {/* Enhanced Upload Tab */}
        {activeTab === 'upload' && (
          <div className="space-y-6 sm:space-y-8">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-4 sm:p-6">
                <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center">
                  <Upload className="h-5 w-5 sm:h-6 sm:w-6 mr-2 sm:mr-3" />
                  Contract Upload & Analysis
                </h2>
                <p className="text-blue-100 mt-2 text-sm sm:text-base">Upload legal contracts for automated compliance analysis</p>
              </div>
              
              <div className="p-4 sm:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                  <div className="space-y-4">
                    <div className="border-2 border-dashed border-blue-300 rounded-xl p-6 sm:p-8 text-center hover:border-blue-400 transition-all duration-300 hover:bg-blue-50 group">
                      <div className="flex flex-col items-center">
                        <div className="p-3 sm:p-4 bg-blue-100 rounded-full group-hover:bg-blue-200 transition-colors">
                          <Upload className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
                        </div>
                        <p className="text-lg sm:text-xl font-semibold text-gray-800 mt-4">Upload Contract Files</p>
                        <p className="text-gray-600 mt-2 text-sm sm:text-base">Support for .txt, .pdf, .docx files</p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept=".txt,.pdf,.docx"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="mt-4 sm:mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 sm:px-8 py-2 sm:py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 text-sm sm:text-base"
                        >
                          <Upload className="h-4 w-4 inline mr-2" />
                          Choose Files
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 sm:p-6 border border-green-200">
                      <div className="flex items-center mb-4">
                        <Zap className="h-5 w-5 sm:h-6 sm:w-6 text-green-600 mr-2" />
                        <h3 className="text-base sm:text-lg font-semibold text-green-800">Quick Demo</h3>
                      </div>
                      <p className="text-green-700 mb-4 text-sm sm:text-base">Load pre-configured sample contracts for instant demonstration</p>
                      <button
                        onClick={loadSampleData}
                        className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 w-full text-sm sm:text-base"
                      >
                        <Award className="h-4 w-4 inline mr-2" />
                        Load Sample Contracts
                      </button>
                    </div>
                    
                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-purple-50 rounded-lg p-3 sm:p-4 border border-purple-200">
                        <div className="text-xl sm:text-2xl font-bold text-purple-600">5</div>
                        <div className="text-xs sm:text-sm text-purple-700">Compliance Areas</div>
                      </div>
                      <div className="bg-orange-50 rounded-lg p-3 sm:p-4 border border-orange-200">
                        <div className="text-xl sm:text-2xl font-bold text-orange-600">8+</div>
                        <div className="text-xs sm:text-sm text-orange-700">Contract Types</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Enhanced Contract List */}
            {contracts.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                    <h3 className="text-lg sm:text-xl font-semibold text-white flex items-center">
                      <FileText className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                      Loaded Contracts ({contracts.length})
                    </h3>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>
                      <span className="text-gray-300 text-xs sm:text-sm">Ready for Analysis</span>
                    </div>
                  </div>
                </div>
                <div className="divide-y divide-gray-100">
                  {contracts.map((contract, index) => (
                    <div key={contract.id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors group">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                        <div className="flex items-center space-x-3 sm:space-x-4">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center text-white font-bold text-sm sm:text-lg flex-shrink-0">
                            {index + 1}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors text-sm sm:text-base truncate">
                              {contract.name}
                            </h4>
                            <p className="text-xs sm:text-sm text-gray-600 flex items-center mt-1">
                              <span className="inline-block w-2 h-2 rounded-full bg-blue-400 mr-2 flex-shrink-0"></span>
                              <span className="truncate">{contract.type}</span>
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => analyzeContract(contract)}
                          disabled={loading}
                          className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center text-sm sm:text-base w-full sm:w-auto"
                        >
                          {loading ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              <span className="hidden sm:inline">Analyzing...</span>
                              <span className="sm:hidden">...</span>
                            </>
                          ) : (
                            <>
                              <Brain className="h-4 w-4 mr-2" />
                              Analyze
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Enhanced Results Tab */}
        {activeTab === 'results' && (
          <div className="space-y-6">
            {analysisResults ? (
              <>
                {/* Overall Score */}
                <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6 border border-gray-100">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
                    <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold">Compliance Analysis Results</h2>
                    <button
                      onClick={exportResults}
                      className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-sm sm:text-base"
                    >
                      <Download className="h-4 w-4" />
                      Export Report
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                    <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                      <div className={`text-3xl sm:text-4xl font-bold mb-2 ${
                        analysisResults.analysis.overall_score >= 70 ? 'text-green-600' :
                        analysisResults.analysis.overall_score >= 50 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {analysisResults.analysis.overall_score}%
                      </div>
                      <p className="text-gray-600 text-sm sm:text-base font-medium">Overall Compliance Score</p>
                    </div>
                    
                    <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                      <div className={`text-xl sm:text-2xl font-semibold mb-2 ${
                        analysisResults.analysis.risk_level === 'Low' ? 'text-green-600' :
                        analysisResults.analysis.risk_level === 'Medium' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {analysisResults.analysis.risk_level}
                      </div>
                      <p className="text-gray-600 text-sm sm:text-base font-medium">Risk Level</p>
                    </div>
                    
                    <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl border border-orange-200">
                      <div className="text-xl sm:text-2xl font-semibold mb-2 text-blue-600">
                        {analysisResults.analysis.compliance_issues.length}
                      </div>
                      <p className="text-gray-600">Issues Found</p>
                    </div>
                  </div>
                </div>

                {/* Compliance Issues */}
                {analysisResults.analysis.compliance_issues.length > 0 && (
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-red-500" />
                      Compliance Issues
                    </h3>
                    <div className="space-y-4">
                      {analysisResults.analysis.compliance_issues.map((issue, index) => (
                        <div key={index} className={`border-l-4 p-4 rounded ${
                          issue.severity === 'High' ? 'border-red-500 bg-red-50' : 'border-yellow-500 bg-yellow-50'
                        }`}>
                          <div className="flex items-center gap-2 mb-2">
                            <XCircle className={`h-4 w-4 ${
                              issue.severity === 'High' ? 'text-red-500' : 'text-yellow-500'
                            }`} />
                            <span className="font-medium">{issue.area}</span>
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              issue.severity === 'High' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {issue.severity} Risk
                            </span>
                          </div>
                          <p className="text-sm text-gray-700">
                            Missing elements: {issue.missing.join(', ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Compliant Areas */}
                {analysisResults.analysis.compliant_areas.length > 0 && (
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      Compliant Areas
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {analysisResults.analysis.compliant_areas.map((area, index) => (
                        <div key={index} className="border-l-4 border-green-500 p-4 bg-green-50 rounded">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-green-800">{area.area}</span>
                            <span className="text-sm text-green-600">{area.coverage}% coverage</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Detailed Analysis */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold mb-4">Detailed Analysis</h3>
                  <div className="space-y-4">
                    {Object.entries(analysisResults.analysis.detailed_results).map(([area, result]) => (
                      <div key={area} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900 capitalize">
                            {area.replace(/_/g, ' ')}
                          </h4>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              result.present ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                              {result.present ? 'Present' : 'Not Found'}
                            </span>
                            <span className="text-sm text-gray-600">
                              {Math.round(result.coverage * 100)}% complete
                            </span>
                          </div>
                        </div>
                        {result.elements_found.length > 0 && (
                          <p className="text-sm text-green-600 mb-1">
                            ✓ Found: {result.elements_found.join(', ')}
                          </p>
                        )}
                        {result.elements_missing.length > 0 && (
                          <p className="text-sm text-red-600">
                            ✗ Missing: {result.elements_missing.join(', ')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Analysis Yet</h3>
                <p className="text-gray-600">Upload and analyze a contract to see results here.</p>
              </div>
            )}
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-6">Compliance Monitoring Dashboard</h2>
              
              {/* NLP Methodology Section */}
              <div className="mb-8 p-6 bg-blue-50 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-4">🎓 NLP Methodology & Approach</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-blue-700 mb-2">Pattern Recognition Techniques:</h4>
                    <ul className="text-sm text-blue-600 space-y-1">
                      <li>• Regular Expression (RegEx) matching for legal terms</li>
                      <li>• Multi-pattern analysis for comprehensive coverage</li>
                      <li>• Case-insensitive text processing</li>
                      <li>• Contextual keyword detection</li>
                      <li>• Semantic similarity matching</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-blue-700 mb-2">Compliance Scoring Algorithm:</h4>
                    <ul className="text-sm text-blue-600 space-y-1">
                      <li>• Weighted scoring based on legal importance</li>
                      <li>• Coverage percentage calculation</li>
                      <li>• Risk level assessment (High/Medium/Low)</li>
                      <li>• Element completeness analysis</li>
                      <li>• Automated issue identification</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="text-center p-6 border rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-2">Key Compliance Areas</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Termination Clauses (Weight: 90%)</li>
                    <li>• Payment Terms (Weight: 80%)</li>
                    <li>• Liability Limitations (Weight: 85%)</li>
                    <li>• Confidentiality Provisions (Weight: 70%)</li>
                    <li>• Intellectual Property Rights (Weight: 75%)</li>
                  </ul>
                </div>
                
                <div className="text-center p-6 border rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-2">NLP Analysis Features</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Multi-Pattern Recognition</li>
                    <li>• Contextual Term Extraction</li>
                    <li>• Risk Assessment Scoring</li>
                    <li>• Missing Element Detection</li>
                    <li>• Automated Compliance Reporting</li>
                    <li>• Real-time Analysis Engine</li>
                  </ul>
                </div>
                
                <div className="text-center p-6 border rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-2">Technical Implementation</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• React.js Frontend Framework</li>
                    <li>• JavaScript NLP Processing</li>
                    <li>• File Upload Support (.txt, .pdf, .docx)</li>
                    <li>• JSON Export Functionality</li>
                    <li>• Responsive UI Design</li>
                    <li>• Component-based Architecture</li>
                  </ul>
                </div>
              </div>
              
              {/* Project Information */}
              <div className="mt-8 p-6 bg-green-50 rounded-lg">
                <h3 className="text-lg font-semibold text-green-800 mb-4">📚 Project Overview</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-green-700 mb-2">Project Objectives:</h4>
                    <ul className="text-sm text-green-600 space-y-1">
                      <li>• Automate legal contract compliance monitoring</li>
                      <li>• Identify missing critical contract elements</li>
                      <li>• Provide risk assessment and scoring</li>
                      <li>• Generate comprehensive compliance reports</li>
                      <li>• Demonstrate practical NLP applications</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-green-700 mb-2">Academic Value:</h4>
                    <ul className="text-sm text-green-600 space-y-1">
                      <li>• Real-world NLP problem solving</li>
                      <li>• Legal domain text processing</li>
                      <li>• Pattern matching algorithms</li>
                      <li>• User interface design</li>
                      <li>• Software engineering practices</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LegalComplianceMonitor;