export type ServiceType = {
  id: number;
  name: string;
  url: string;
  status: "online" | "offline" | "checking";
  responseTime: number;
  lastChecked: Date;
};

export const servicesData: ServiceType[] = [
  {
    id: 1,
    name: "phpmyadmin",
    url: "http://100.125.110.121:5000",
    status: "checking",
    responseTime: 0,
    lastChecked: new Date(),
  },
];
