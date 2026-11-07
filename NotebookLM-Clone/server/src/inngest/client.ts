import { Inngest } from "inngest";

//create a client to send and receive events

export const inngest = new Inngest({ id: "notebookLMClone" });

export type SourceCreatedEvent = {
  name: "source/created";
  data: {
    sourceId: string;
    workspaceId: string;
  };
};

export type InngestEvents = SourceCreatedEvent;

//command to run inngest
//npx inngest-cli@latest dev -u http://localhost:3000/api/ingest
