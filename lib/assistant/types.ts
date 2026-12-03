export type Language = "ar" | "en";
export type ExplanationDepth = "brief" | "standard" | "detailed";
export type PriorityLevel = "high" | "medium" | "initial" | "specialist" | "out_of_scope";
export type ConfidentialityLevel = "public" | "internal" | "confidential";
export type LeadPipelineStage =
  | "new"
  | "contacted"
  | "qualified"
  | "meeting_requested"
  | "closed";

export type ContactChannel = "phone" | "email" | "consultant" | "virtual_meeting";

export type StaffRole =
  | "system_admin"
  | "knowledge_manager"
  | "leads_manager"
  | "consultant"
  | "analytics_viewer";

export type Permission =
  | "conversations:read"
  | "conversations:write"
  | "leads:read"
  | "leads:write"
  | "knowledge:read"
  | "knowledge:write"
  | "personality:write"
  | "staff:manage"
  | "analytics:read";

export type ChatMessageRecord = {
  id: string;
  conversationId: string;
  sender: "user" | "assistant" | "system";
  content: string;
  language: Language;
  intent?: string;
  topic?: string;
  sourceRef?: string;
  abstained?: boolean;
  responseTimeMs?: number;
  createdAt: string;
};

export type InternalNote = {
  id: string;
  author: string;
  text: string;
  createdAt: string;
};

export type ConversationStatus = "active" | "resolved" | "handoff_requested" | "archived";

export type ConversationRecord = {
  id: string;
  sessionId: string;
  visitorName?: string;
  companyName?: string;
  language: Language;
  currentPath?: string;
  trafficSource?: string;
  topic?: string;
  serviceSlug?: string;
  status: ConversationStatus;
  requiresFollowUp: boolean;
  assignedTo?: string;
  summary?: string;
  handoffReason?: string;
  notes: InternalNote[];
  messageCount: number;
  createdAt: string;
  updatedAt: string;
};

export type QualifiedLeadRecord = {
  id: string;
  conversationId?: string;
  referenceId?: number | null;
  name: string;
  company?: string;
  sector?: string;
  country?: string;
  email: string;
  stage: string;
  challenge: string;
  recommendedService?: string;
  priority: PriorityLevel;
  pipelineStage: LeadPipelineStage;
  assignedTo?: string;
  preferredChannel?: ContactChannel;
  preferredSlot?: string;
  meetingStatus?: "none" | "pending_confirmation" | "confirmed" | "cancelled";
  summary?: string;
  createdAt: string;
  updatedAt: string;
};

export type KnowledgeDocument = {
  id: string;
  title: string;
  titleEn?: string;
  category: string;
  contentAr: string;
  contentEn?: string;
  keywords: string[];
  sourceRef: string;
  version: string;
  effectiveDate: string;
  confidentiality: ConfidentialityLevel;
  approved: boolean;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
};

export type KnowledgeVersionRecord = {
  id: string;
  documentId: string;
  version: string;
  snapshot: KnowledgeDocument;
  savedAt: string;
  savedBy: string;
};

export type UnansweredQuestion = {
  id: string;
  conversationId?: string;
  question: string;
  language: Language;
  reason: "out_of_scope" | "low_confidence" | "conflict" | "insufficient_info";
  resolved: boolean;
  count: number;
  createdAt: string;
  lastAskedAt: string;
};

export type FeedbackRecord = {
  id: string;
  conversationId: string;
  messageId?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  createdAt: string;
};

export type PersonalityConfig = {
  assistantNameAr: string;
  assistantNameEn: string;
  greetingAr: string;
  greetingEn: string;
  toneDescription: string;
  supportedLanguages: Language[];
  allowedTopicsScope: string;
  handoffTriggers: string[];
  proactiveNextStep: boolean;
  retentionDays: number;
  updatedAt: string;
};

export type StaffMember = {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  active: boolean;
  createdAt: string;
};

export type AuditLogEntry = {
  id: string;
  actor: string;
  role: StaffRole | "system";
  action: string;
  target: string;
  detail?: string;
  createdAt: string;
};

export type AnalyticsSnapshot = {
  totalConversations: number;
  totalUniqueVisitors: number;
  conversationsToday: number;
  conversationsThisWeek: number;
  conversationsThisMonth: number;
  avgResponseTimeMs: number;
  avgMessagesPerConversation: number;
  resolutionRatePercent: number;
  handoffRatePercent: number;
  abstentionCount: number;
  abstentionRatePercent: number;
  avgSatisfactionRating: number;
  feedbackCount: number;
  totalLeads: number;
  qualifiedHighMediumLeads: number;
  meetingRequestsCount: number;
  meetingConversionPercent: number;
  topServices: { name: string; count: number }[];
  topSectors: { name: string; count: number }[];
  trafficSources: { source: string; leads: number }[];
  topUnanswered: UnansweredQuestion[];
  knowledgeConflictsCount: number;
  feedbackNotes: string[];
};
