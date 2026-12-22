"use client";

import {
  Button,
  Card,
  CardBody,
  Chip,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  useDisclosure,
} from "@heroui/react";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { AdminSidebar } from "@/components/sidebar/AdminSidebar";
import PageHeading from "@/components/PageHeading";
import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";
import { deleteProject, saveProject } from "@/app/actions/projectActions";
import { ProjectWithCompanies } from "@/lib/types";

type CompanyOption = { id: number; name: string };

type Props = {
  projects: ProjectWithCompanies[];
  companies: CompanyOption[];
};

type Draft = {
  id: number;
  name: string;
  code: string;
  powerBiUrl: string;
  companyIds: number[];
};

const emptyDraft: Draft = {
  id: 0,
  name: "",
  code: "",
  powerBiUrl: "",
  companyIds: [],
};

const columns = [
  { name: "PROJECT", uid: "project" },
  { name: "CODE", uid: "code" },
  { name: "COMPANIES", uid: "companies" },
  { name: "REPORT", uid: "report" },
  { name: "ACTIONS", uid: "actions" },
];

export default function Projects({ projects, companies }: Props) {
  const router = useRouter();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onOpenChange: onDeleteOpenChange,
  } = useDisclosure();

  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [isSaving, setIsSaving] = useState(false);

  const openEditor = (project?: ProjectWithCompanies) => {
    setDraft(
      project
        ? {
            id: project.id,
            name: project.name,
            code: project.code,
            powerBiUrl: project.powerBiUrl ?? "",
            companyIds: project.companyAccounts.map((c) => c.id),
          }
        : emptyDraft
    );
    onOpen();
  };

  const onSave = async (onClose: () => void) => {
    setIsSaving(true);
    let result: Awaited<ReturnType<typeof saveProject>>;
    try {
      result = await saveProject(draft);
    } catch (error) {
      // The request itself failed (connection dropped, server restarted).
      // Without this the button spins forever and nothing is shown.
      console.error(error);
      toast.error("Could not reach the server. Please try again.");
      return;
    } finally {
      setIsSaving(false);
    }

    if (result.status === "error") {
      toast.error(
        typeof result.error === "string"
          ? result.error
          : "Could not save project."
      );
      return;
    }
    toast.success("Project saved.");
    onClose();
    router.refresh();
  };

  const onDelete = async () => {
    let result: Awaited<ReturnType<typeof deleteProject>>;
    try {
      result = await deleteProject(draft.id);
    } catch (error) {
      console.error(error);
      toast.error("Could not reach the server. Please try again.");
      return;
    }
    if (result.status === "error") {
      toast.error(
        typeof result.error === "string"
          ? result.error
          : "Could not delete project."
      );
      return;
    }
    toast.success("Project deleted.");
    router.refresh();
  };

  const renderCell = (project: ProjectWithCompanies, columnKey: string) => {
    switch (columnKey) {
      case "project":
        return <span className="font-medium">{project.name}</span>;
      case "code":
        return <span className="text-default-500">{project.code}</span>;
      case "companies":
        return project.companyAccounts.length ? (
          <div className="flex flex-wrap gap-1">
            {project.companyAccounts.map((c) => (
              <Chip key={c.id} size="sm" variant="flat">
                {c.name}
              </Chip>
            ))}
          </div>
        ) : (
          <span className="text-default-400">—</span>
        );
      case "report":
        return project.powerBiUrl ? (
          <Chip size="sm" variant="flat" color="primary">
            Configured
          </Chip>
        ) : (
          <span className="text-default-400">—</span>
        );
      case "actions":
        return (
          <div className="flex items-center justify-center gap-2">
            <Button
              size="sm"
              variant="flat"
              color="primary"
              onPress={() => openEditor(project)}
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant="flat"
              color="danger"
              onPress={() => {
                setDraft({ ...emptyDraft, id: project.id, name: project.name });
                onDeleteOpen();
              }}
            >
              Delete
            </Button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-full w-full">
      <AdminSidebar />
      <div className="flex-1 min-w-0 flex flex-col gap-6 p-6 sm:p-10 overflow-y-auto">
        <PageHeading
          title="Projects"
          action={
            <Button color="primary" type="button" onPress={() => openEditor()}>
              Add Project
            </Button>
          }
        />
        <Card>
          <CardBody>
            <Table aria-label="Projects" removeWrapper>
              <TableHeader columns={columns}>
                {(column) => (
                  <TableColumn
                    key={column.uid}
                    align={column.uid === "actions" ? "center" : "start"}
                  >
                    {column.name}
                  </TableColumn>
                )}
              </TableHeader>
              <TableBody items={projects} emptyContent="No projects yet.">
                {(item) => (
                  <TableRow key={item.id}>
                    {(columnKey) => (
                      <TableCell>
                        {renderCell(item, columnKey as string)}
                      </TableCell>
                    )}
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardBody>
        </Card>

        <Modal isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
          <ModalContent>
            {(onClose) => (
              <>
                <ModalHeader className="flex flex-col gap-1">
                  {draft.id === 0 ? "Add Project" : "Edit Project"}
                </ModalHeader>
                <ModalBody className="gap-4">
                  <Input
                    label="Project Name"
                    variant="bordered"
                    isRequired
                    value={draft.name}
                    onValueChange={(name) => setDraft({ ...draft, name })}
                  />
                  <Input
                    label="Project Code"
                    variant="bordered"
                    isRequired
                    value={draft.code}
                    onValueChange={(code) => setDraft({ ...draft, code })}
                  />
                  <Input
                    label="Power BI Report URL"
                    placeholder="https://app.powerbi.com/reportEmbed?reportId=..."
                    description="Paste the iframe's src URL, not the whole <iframe> tag."
                    variant="bordered"
                    value={draft.powerBiUrl}
                    onValueChange={(powerBiUrl) =>
                      setDraft({ ...draft, powerBiUrl })
                    }
                  />
                  <Select
                    label="Companies"
                    placeholder="Select the companies on this project"
                    description="Users of these companies can see this project's report."
                    variant="bordered"
                    selectionMode="multiple"
                    selectedKeys={draft.companyIds.map(String)}
                    onSelectionChange={(keys) =>
                      setDraft({
                        ...draft,
                        companyIds: Array.from(keys).map(Number),
                      })
                    }
                  >
                    {companies.map((company) => (
                      <SelectItem key={String(company.id)}>
                        {company.name}
                      </SelectItem>
                    ))}
                  </Select>
                </ModalBody>
                <ModalFooter>
                  <Button color="default" variant="flat" onPress={onClose}>
                    Close
                  </Button>
                  <Button
                    color="primary"
                    isLoading={isSaving}
                    onPress={() => onSave(onClose)}
                  >
                    {draft.id === 0 ? "Add Project" : "Save"}
                  </Button>
                </ModalFooter>
              </>
            )}
          </ModalContent>
        </Modal>
        <DeleteConfirmationModal
          isOpen={isDeleteOpen}
          onOpenChange={onDeleteOpenChange}
          title="Delete Project"
          message={`Are you sure you want to delete ${draft.name}?`}
          confirmLabel={`Delete ${draft.name}`}
          onConfirm={onDelete}
        />
      </div>
    </div>
  );
}
