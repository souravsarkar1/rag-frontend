import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { documentService } from '@/services/document.service';
import type { Document, DocumentsResponse, UploadDocumentResponse, DocumentFilters } from '@/types/document.types';
import type { RootState } from '@/store';

interface DocumentState {
  documents: Document[];
  total: number;
  loading: boolean;
  error: string | null;
  uploadProgress: Record<string, number>;
  selectedDocument: Document | null;
}

const initialState: DocumentState = {
  documents: [],
  total: 0,
  loading: false,
  error: null,
  uploadProgress: {},
  selectedDocument: null,
};

export const fetchDocuments = createAsyncThunk<
  DocumentsResponse,
  DocumentFilters,
  { state: RootState; rejectValue: string }
>(
  'documents/fetchAll',
  async (params: DocumentFilters = {}, { rejectWithValue }) => {
    try {
      const response = await documentService.getAll(params);
      return response;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
  {
    condition: (_, { getState }) => !getState().documents.loading,
  }
);

export const uploadDocument = createAsyncThunk(
  'documents/upload',
  async (file: File, { rejectWithValue }) => {
    try {
      const response = await documentService.upload(file);
      return response;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const deleteDocument = createAsyncThunk(
  'documents/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await documentService.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const replaceDocument = createAsyncThunk(
  'documents/replace',
  async ({ id, file }: { id: string; file: File }, { rejectWithValue }) => {
    try {
      const response = await documentService.replace(id, file);
      return response;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

const documentSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    setUploadProgress: (state, action: PayloadAction<{ id: string; progress: number }>) => {
      state.uploadProgress[action.payload.id] = action.payload.progress;
    },
    clearUploadProgress: (state, action: PayloadAction<string>) => {
      delete state.uploadProgress[action.payload];
    },
    setSelectedDocument: (state, action: PayloadAction<Document | null>) => {
      state.selectedDocument = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDocuments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.loading = false;
        state.documents = action.payload.documents;
        state.total = action.payload.total;
      })
      .addCase(fetchDocuments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to fetch documents';
      })
      .addCase(uploadDocument.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadDocument.fulfilled, (state, action) => {
        state.loading = false;
        state.documents.unshift(action.payload.document);
        state.total += 1;
      })
      .addCase(uploadDocument.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to upload document';
      })
      .addCase(deleteDocument.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.loading = false;
        state.documents = state.documents.filter((doc) => doc.id !== action.payload);
        state.total -= 1;
      })
      .addCase(deleteDocument.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to delete document';
      })
      .addCase(replaceDocument.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(replaceDocument.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.documents.findIndex((doc) => doc.id === action.payload.document.id);
        if (index !== -1) {
          state.documents[index] = action.payload.document;
        }
      })
      .addCase(replaceDocument.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to replace document';
      });
  },
});

export const { setUploadProgress, clearUploadProgress, setSelectedDocument, clearError } = documentSlice.actions;
export default documentSlice.reducer;