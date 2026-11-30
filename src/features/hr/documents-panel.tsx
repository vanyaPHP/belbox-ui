"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Download, FileText, Loader2, Trash2, Upload, UploadCloud } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Panel } from "@/components/common/detail";
import { FormField, SelectField } from "@/components/common/form";
import { useDeleteDocument, useUploadDocument } from "@/features/hr/api";
import { toastError } from "@/lib/notify";
import { downloadFile } from "@/lib/api";
import { DOCUMENT_TYPE_LABELS, options } from "@/lib/labels";
import type { DocumentType, EmployeeDocument } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function fileName(path: string) {
  return path.split("/").pop() ?? path;
}

function UploadDialog({ employeeId, open, onOpenChange }: { employeeId: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const upload = useUploadDocument(employeeId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<DocumentType | "">("");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = (candidate: File | undefined) => {
    if (!candidate) return;
    if (candidate.size > MAX_FILE_SIZE) {
      setError("Файл больше 10 МБ");
      return;
    }
    setError(null);
    setFile(candidate);
  };

  const close = (next: boolean) => {
    if (upload.isPending) return;
    onOpenChange(next);
    if (!next) {
      setType("");
      setFile(null);
      setError(null);
    }
  };

  const submit = async () => {
    if (!type || !file) {
      setError(!type ? "Выберите тип документа" : "Выберите файл");
      return;
    }
    try {
      await upload.mutateAsync({ type, file });
      toast.success("Документ загружен");
      close(false);
    } catch (e) {
      toastError(e);
    }
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="gap-0 p-0 sm:max-w-lg">
        <div className="border-b border-gray-200 px-6 py-5 dark:border-gray-700">
          <DialogTitle className="text-lg font-semibold text-gray-900 dark:text-white">Загрузка документа</DialogTitle>
          <DialogDescription>PDF или изображение, не больше 10 МБ.</DialogDescription>
        </div>
        <div className="space-y-5 px-6 py-5">
          <FormField label="Тип документа" required htmlFor="document_type">
            <SelectField
              id="document_type"
              value={type}
              onChange={setType}
              options={options(DOCUMENT_TYPE_LABELS)}
              emptyLabel="Выберите тип…"
            />
          </FormField>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              pick(e.dataTransfer.files[0]);
            }}
            className={cn(
              "flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors",
              dragging
                ? "border-blue-500 bg-blue-50 dark:bg-blue-500/10"
                : "border-gray-300 hover:border-gray-400 hover:bg-gray-50 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-700/30",
            )}
          >
            <motion.span animate={{ y: dragging ? -4 : 0 }} className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <UploadCloud className="size-5" />
            </motion.span>
            {file ? (
              <>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{file.name}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">{(file.size / 1024).toFixed(0)} КБ · нажмите, чтобы заменить</span>
              </>
            ) : (
              <>
                <span className="text-sm font-medium text-gray-900 dark:text-white">Перетащите файл или нажмите для выбора</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">PDF, JPG, PNG</span>
              </>
            )}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,image/*"
            className="hidden"
            onChange={(e) => pick(e.target.files?.[0])}
          />
          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
        </div>
        <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50/60 px-6 py-4 sm:flex-row sm:justify-end dark:border-gray-700 dark:bg-gray-900/30">
          <Button variant="outline" size="lg" onClick={() => close(false)} disabled={upload.isPending}>
            Отмена
          </Button>
          <Button size="lg" onClick={submit} disabled={upload.isPending}>
            {upload.isPending ? <Loader2 className="animate-spin" /> : <Upload />}
            Загрузить
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function DocumentsPanel({
  employeeId,
  documents,
  canWrite,
}: {
  employeeId: string;
  documents: EmployeeDocument[];
  canWrite: boolean;
}) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [toDelete, setToDelete] = useState<EmployeeDocument | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const remove = useDeleteDocument(employeeId);

  return (
    <Panel
      title="Документы"
      icon={<FileText />}
      bodyClassName={documents.length ? "p-2" : undefined}
      actions={
        canWrite && (
          <Button variant="outline" size="lg" onClick={() => setUploadOpen(true)}>
            <Upload /> Загрузить
          </Button>
        )
      }
    >
      {documents.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-gray-300 py-8 text-center dark:border-gray-700">
          <FileText className="size-5 text-gray-400" />
          <p className="text-sm text-gray-500 dark:text-gray-400">Документы ещё не загружены</p>
        </div>
      ) : (
        <ul>
          <AnimatePresence initial={false}>
            {documents.map((doc) => (
              <motion.li
                key={doc.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/40"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
                  <FileText className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                    {DOCUMENT_TYPE_LABELS[doc.document_type] ?? doc.document_type}
                  </p>
                  <p className="truncate font-mono text-[11px] text-gray-500 dark:text-gray-400">{fileName(doc.path)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label="Скачать"
                  disabled={downloading === doc.id}
                  onClick={async () => {
                    setDownloading(doc.id);
                    try {
                      await downloadFile(`hr/employees/${employeeId}/documents/${doc.id}`, fileName(doc.path));
                    } catch (e) {
                      toastError(e);
                    } finally {
                      setDownloading(null);
                    }
                  }}
                >
                  {downloading === doc.id ? <Loader2 className="animate-spin" /> : <Download />}
                </Button>
                {canWrite && (
                  <Button
                    variant="ghost"
                    size="icon-lg"
                    aria-label="Удалить"
                    className="text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                    onClick={() => setToDelete(doc)}
                  >
                    <Trash2 />
                  </Button>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <UploadDialog employeeId={employeeId} open={uploadOpen} onOpenChange={setUploadOpen} />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        tone="danger"
        icon={<Trash2 />}
        title="Удалить документ?"
        description={toDelete ? `«${DOCUMENT_TYPE_LABELS[toDelete.document_type]}» будет удалён без возможности восстановления.` : ""}
        confirmLabel="Удалить"
        onConfirm={async () => {
          try {
            await remove.mutateAsync(toDelete!.id);
            toast.success("Документ удалён");
          } catch (e) {
            toastError(e);
            throw e;
          }
        }}
      />
    </Panel>
  );
}
