export interface User {
  id: number;
  name: string;
  email: string;
}

export interface TableColumn {
  id: string
  name: string
  type: string
}
export interface DataSchema {
  title: string,
  type: string
}

export interface TableList {
  TableName: string;
  TableColumns: TableCol[];
}
export interface TableCol {
  COLUMN_NAME: string;
  DATA_TYPE: string;
}