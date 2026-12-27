import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  CitizenReport,
  CitizenReportInput,
  RegionKey,
  ReportSiteType,
  ReportStatus,
} from '../types';

export const REPORTS_COLLECTION = 'citizen_reports';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const REPORT_LIMITS = {
  authorNameMin: 1,
  authorNameMax: 100,
  districtNameMin: 2,
  districtNameMax: 120,
  descriptionMin: 5,
  descriptionMax: 600,
  latMin: 29.0,
  latMax: 38.0,
  lngMin: 38.5,
  lngMax: 49.0,
} as const;

export function isWithinIraqBounds(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= REPORT_LIMITS.latMin &&
    lat <= REPORT_LIMITS.latMax &&
    lng >= REPORT_LIMITS.lngMin &&
    lng <= REPORT_LIMITS.lngMax
  );
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return new Date().toISOString();
}

function mapReportDoc(snap: QueryDocumentSnapshot<DocumentData>): CitizenReport {
  const data = snap.data();
  return {
    id: snap.id,
    ownerId: String(data.ownerId ?? ''),
    authorName: String(data.authorName ?? ''),
    region: (data.region as RegionKey) ?? 'mosul',
    districtName: String(data.districtName ?? ''),
    siteType: (data.siteType as ReportSiteType) ?? 'street',
    waterNearby: Boolean(data.waterNearby),
    description: String(data.description ?? ''),
    lat: Number(data.lat ?? 0),
    lng: Number(data.lng ?? 0),
    status: (data.status as ReportStatus) ?? 'pending',
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

function sortByCreatedAtDesc(items: CitizenReport[]): CitizenReport[] {
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function subscribeApprovedReports(
  onData: (reports: CitizenReport[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, REPORTS_COLLECTION),
    where('status', '==', 'approved'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(sortByCreatedAtDesc(snapshot.docs.map(mapReportDoc)));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, REPORTS_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeUserReports(
  uid: string,
  onData: (reports: CitizenReport[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, REPORTS_COLLECTION),
    where('ownerId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(sortByCreatedAtDesc(snapshot.docs.map(mapReportDoc)));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, REPORTS_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeAdminReports(
  onData: (reports: CitizenReport[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(collection(db, REPORTS_COLLECTION), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(sortByCreatedAtDesc(snapshot.docs.map(mapReportDoc)));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, REPORTS_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

function generateReportId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rep-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function createCitizenReport(
  user: User,
  input: CitizenReportInput
): Promise<string> {
  const reportId = generateReportId();
  const docPath = `${REPORTS_COLLECTION}/${reportId}`;

  const rawAuthor = (user.displayName ?? user.email?.split('@')[0] ?? 'Citizen').trim();
  const authorName = (rawAuthor.length > 0 ? rawAuthor : 'Citizen').slice(
    0,
    REPORT_LIMITS.authorNameMax
  );
  const districtName = input.districtName.trim().slice(0, REPORT_LIMITS.districtNameMax);
  const description = input.description.trim().slice(0, REPORT_LIMITS.descriptionMax);
  const lat = Number(input.lat.toFixed(6));
  const lng = Number(input.lng.toFixed(6));

  if (districtName.length < REPORT_LIMITS.districtNameMin) {
    throw new Error('INVALID_DISTRICT');
  }
  if (description.length < REPORT_LIMITS.descriptionMin) {
    throw new Error('INVALID_DESCRIPTION');
  }
  if (!isWithinIraqBounds(lat, lng)) {
    throw new Error('INVALID_BOUNDS');
  }

  try {
    await setDoc(doc(db, REPORTS_COLLECTION, reportId), {
      ownerId: user.uid,
      authorName,
      region: input.region,
      districtName,
      siteType: input.siteType,
      waterNearby: input.waterNearby,
      description,
      lat,
      lng,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return reportId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updatePendingCitizenReport(
  reportId: string,
  input: CitizenReportInput
): Promise<void> {
  const docPath = `${REPORTS_COLLECTION}/${reportId}`;
  const districtName = input.districtName.trim().slice(0, REPORT_LIMITS.districtNameMax);
  const description = input.description.trim().slice(0, REPORT_LIMITS.descriptionMax);
  const lat = Number(input.lat.toFixed(6));
  const lng = Number(input.lng.toFixed(6));

  if (districtName.length < REPORT_LIMITS.districtNameMin) {
    throw new Error('INVALID_DISTRICT');
  }
  if (description.length < REPORT_LIMITS.descriptionMin) {
    throw new Error('INVALID_DESCRIPTION');
  }
  if (!isWithinIraqBounds(lat, lng)) {
    throw new Error('INVALID_BOUNDS');
  }

  try {
    await updateDoc(doc(db, REPORTS_COLLECTION, reportId), {
      region: input.region,
      districtName,
      siteType: input.siteType,
      waterNearby: input.waterNearby,
      description,
      lat,
      lng,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function moderateCitizenReport(
  reportId: string,
  status: ReportStatus
): Promise<void> {
  const docPath = `${REPORTS_COLLECTION}/${reportId}`;
  try {
    await updateDoc(doc(db, REPORTS_COLLECTION, reportId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteCitizenReport(reportId: string): Promise<void> {
  const docPath = `${REPORTS_COLLECTION}/${reportId}`;
  try {
    await deleteDoc(doc(db, REPORTS_COLLECTION, reportId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
