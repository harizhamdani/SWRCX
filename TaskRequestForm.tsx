import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formSchema, FormValues } from "@/types";
import { showError, showSuccess } from "@/utils/toast";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const TaskRequestForm = () => {
  const [confirmedData, setConfirmedData] = useState<FormValues | null>(null);
  const [showNextStep, setShowNextStep] = useState(false);
useEffect(() => { setShowNextStep(false); }, []);
  const [qaOptions, setQaOptions] = useState({ priorityCodes: [], processTypes: [] });
  const [loadingNextStep, setLoadingNextStep] = useState(false);
  const [lotIds, setLotIds] = useState<string[]>([""]);
  const [moduleLotInfo, setModuleLotInfo] = useState<any[]>([]);
  const [showModuleInfoPage, setShowModuleInfoPage] = useState(false);

  
  const [showSamplingPlanPage, setShowSamplingPlanPage] = useState(false);
  const [qaProcessNames, setQaProcessNames] = useState<string[]>([]);
  const [samplingPlanData, setSamplingPlanData] = useState<Record<string, any[]>>({});
const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      requestType: "",
      taskPriority: "",
      dateOfRequest: new Date(),
      productType: "",
      qawrNumber: "",
      projectName: "",
      productName: "",
      qaPriorityCode: "",
      qaProcessType: ""
    },
  });

  const requestType = form.watch("requestType");

  const handleNextClick = async () => {
    const values = form.getValues();
    // Validate Username: alphabetic only
    const username = values.username || "";
    if (!username.match(/^[A-Za-z]+$/)) {
        showError("Username must contain only alphabetic characters.");
        return;
    }

    // Validate QAWR Number: exactly 6 digits
    const qawr = values.qawrNumber || "";
    if (!qawr.match(/^\d{6}$/)) {
        showError("QAWR Number must be exactly 6 digits.");
        return;
    }

    if (!values.productType || !values.qawrNumber || !values.projectName || !values.productName) {
      showError("Please fill in all required fields before proceeding.");
      return;
    }

    setLoadingNextStep(true);
    try {
      const res = await fetch(`${API_BASE}/api/qa-options`);
      if (!res.ok) throw new Error("Failed to fetch QA options");
      const data = await res.json();
      setQaOptions({
        priorityCodes: data.priorityCodes || [],
        processTypes: data.processTypes || [],
      });
      setShowNextStep(true);
    } catch (e: any) {
      console.error("API call failed:", e);
      showError(e.message || "Failed to load QA options");
    } finally {
      setLoadingNextStep(false);
    }
  };

  const handleLotIdChange = (index: number, value: string) => {
    const updated = [...lotIds];
    updated[index] = value;
    setLotIds(updated);
  };

  const addLotIdRow = () => {
    setLotIds([...lotIds, ""]);
  };

  const removeLotIdRow = (index: number) => {
    const updated = lotIds.filter((_, i) => i !== index);
    setLotIds(updated);
  };

  const handleBackClick = () => {
    setShowNextStep(false);
    setModuleLotInfo([]);
    setShowModuleInfoPage(false);
  };

  const handleModuleLotInfoFetch = async () => {
    setLoadingNextStep(true);
    try {
      const payload = {
        lotIds: lotIds.filter(id => id.trim() !== ""),
        qawrNumber: form.getValues().qawrNumber
      };
      const res = await fetch(`${API_BASE}/api/module-lot-info`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to fetch module lot info");
      const data = await res.json();
      setModuleLotInfo(Array.isArray(data) ? data : data.moduleLotInfo || []);
      setShowModuleInfoPage(true);
    } catch (e: any) {
      console.error("Module lot info fetch failed:", e);
      showError(e.message || "Failed to load module lot info");
    } finally {
      setLoadingNextStep(false);
    }
  };

  
  const handleSamplingPlanFetch = async () => {
    setLoadingNextStep(true);
    try {
      const res = await fetch(`${API_BASE}/api/qa-process-name`);
      if (!res.ok) throw new Error("Failed to fetch QA PROCESS NAME");
      const data = await res.json();
      setQaProcessNames(data.qaProcessNames || []);
      const initialSamplingPlan: Record<string, any[]> = {};
      lotIds.forEach((lotId) => {
        initialSamplingPlan[lotId] = [{
          qaProcessName: "",
          samplingQty: 0,
          testType: "Standard",
          nonStdAttr: ""
        }];
      });
      setSamplingPlanData(initialSamplingPlan);
      setShowSamplingPlanPage(true);
    } catch (e: any) {
      console.error("QA PROCESS NAME fetch failed:", e);
      showError(e.message || "Failed to load QA PROCESS NAME");
    } finally {
      setLoadingNextStep(false);
    }
  };
return (
    <div className="container mx-auto px-6 py-8 max-w-6xl relative">
{showNextStep && (
  <div className="absolute top-4 right-4">
    <Button
      variant="outline"
      onClick={() => {
        if (confirm("Are you sure you want to return to the home page? All entered data will be lost.")) {
          window.location.href = "/";
        }
      }}
    >
      Home
    </Button>
  </div>
)}

      {loadingNextStep && (
        <div className="fixed inset-0 bg-white bg-opacity-70 flex items-center justify-center z-50">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
        </div>
      )}
      <h1 className="text-3xl font-bold mb-6 text-center">SWRC Task Request Form</h1>
      {!showModuleInfoPage ? (
        <Form {...form}>
          <form onSubmit={(e) => { e.preventDefault(); handleModuleLotInfoFetch(); }} className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-6">
              <FormField control={form.control} name="username" render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl><Input placeholder="Enter your username" className={showNextStep ? "bg-gray-300 text-gray-900 cursor-not-allowed" : ""}  readOnly={showNextStep} className={showNextStep ? "bg-gray-300 text-gray-900 cursor-not-allowed" : ""} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <div className="md:col-span-6">
              <FormField control={form.control} name="requestType" render={({ field }) => (
                <FormItem>
                  <FormLabel>Request Type</FormLabel>
                  <Select disabled={showNextStep} className={showNextStep ? "bg-gray-300 text-gray-900 cursor-not-allowed" : ""} onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger readOnly={showNextStep} className={showNextStep ? "bg-gray-300 text-gray-900 cursor-not-allowed" : ""}><SelectValue placeholder="Select a request type" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Lot Sampling">Lot Sampling</SelectItem>
                      <SelectItem value="Lot Transfer">Lot Transfer</SelectItem>
                      <SelectItem value="Shipment Request">Shipment Request</SelectItem>
                      <SelectItem value="Scrap Request">Scrap Request</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            {requestType === "Lot Sampling" && !showNextStep && (
              <div className="md:col-span-12 border p-4 rounded-md">
                <h2 className="text-xl font-semibold mb-4">Lot Sampling - Step 1</h2>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-4">
                    <FormField control={form.control} name="productType" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Type</FormLabel>
                        <FormControl>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger><SelectValue placeholder="Select product type" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Module">Module</SelectItem>
                              <SelectItem value="SSD">SSD</SelectItem>
                              <SelectItem value="DRAM">DRAM</SelectItem>
                              <SelectItem value="NAND">NAND</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <div className="md:col-span-4">
                    <FormField control={form.control} name="qawrNumber" render={({ field }) => (
                      <FormItem>
                        <FormLabel>QAWR Number</FormLabel>
                        <FormControl><Input placeholder="Enter QAWR number" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <div className="md:col-span-4">
                    </div>
                  <div className="md:col-span-6">
                    <FormField control={form.control} name="projectName" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Project Name</FormLabel>
                        <FormControl><Input placeholder="Enter project name" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <div className="md:col-span-6">
                    <FormField control={form.control} name="productName" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Name</FormLabel>
                        <FormControl><Input placeholder="Enter product name" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>
                <div className="mt-4 flex justify-end"><Button type="button" onClick={handleNextClick}>Next</Button></div>
              </div>
            )}
            {requestType === "Lot Sampling" && showNextStep && (
              <div className="md:col-span-12 border p-4 rounded-md mt-6">
                
<div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4">
  <div className="md:col-span-4 bg-gray-300 text-gray-900 cursor-not-allowed p-2 rounded">
    <strong>Username:</strong> {form.getValues().username}
  </div>
  <div className="md:col-span-4 bg-gray-300 text-gray-900 cursor-not-allowed p-2 rounded">
    <strong>Request Type:</strong> {form.getValues().requestType}
  </div>
  <div className="md:col-span-4 bg-gray-300 text-gray-900 cursor-not-allowed p-2 rounded">
    <strong>Product Type:</strong> {form.getValues().productType}
  </div>
  <div className="md:col-span-4 bg-gray-300 text-gray-900 cursor-not-allowed p-2 rounded">
    <strong>QAWR Number:</strong> {form.getValues().qawrNumber}
  </div>
  <div className="md:col-span-4 bg-gray-300 text-gray-900 cursor-not-allowed p-2 rounded">
    <strong>Project Name:</strong> {form.getValues().projectName}
  </div>
  <div className="md:col-span-4 bg-gray-300 text-gray-900 cursor-not-allowed p-2 rounded">
    <strong>Product Name:</strong> {form.getValues().productName}
  </div>
</div>
<h2 className="text-xl font-semibold mb-4">Lot Sampling - Step 2</h2>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-6">
                    <FormField control={form.control} name="qaPriorityCode" render={({ field }) => (
                      <FormItem>
                        <FormLabel>QA Priority Code</FormLabel>
                        <FormControl>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger><SelectValue placeholder="Select QA Priority Code" /></SelectTrigger>
                            <SelectContent>
                              {qaOptions.priorityCodes.map((code: string, idx: number) => (
                                <SelectItem key={idx} value={code}>{code}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <div className="md:col-span-6">
                    <FormField control={form.control} name="qaProcessType" render={({ field }) => (
                      <FormItem>
                        <FormLabel>QA Process Type</FormLabel>
                        <FormControl>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger><SelectValue placeholder="Select QA Process Type" /></SelectTrigger>
                            <SelectContent className="origin-top max-h-60 overflow-y-auto">
                              {qaOptions.processTypes.map((type: string, idx: number) => (
                                <SelectItem key={idx} value={type}>{type}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>
                <div className="mt-6">
                  <FormLabel className="block mb-2">Lot IDs</FormLabel>
                  <div className="space-y-4">
                    {lotIds.map((id, index) => (
                      <div key={index} className="rounded-md p-4 shadow-md bg-gray-800 text-white flex items-center gap-4 border border-gray-700">
                        <Input value={id} onChange={(e) => handleLotIdChange(index, e.target.value)} placeholder="Enter 10-char Lot ID" className="flex-1 bg-gray-700 text-white" />
                        <button type="button" onClick={() => removeLotIdRow(index)} className="text-white text-lg px-2">X</button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex justify-between">
                    <Button type="button" onClick={addLotIdRow}>+ Add Lot ID</Button>
                    <Button type="submit">Next</Button>
                  </div>
                </div>
              </div>
            )}
          </form>
        </Form>
      ) : (
        <div className="mt-6 overflow-auto">
          <h2 className="text-xl font-semibold mb-4">Module Lot Info</h2>
          <table className="min-w-full table-auto border border-gray-600">
            <thead>
              <tr className="bg-gray-700 text-white">
                <th className="px-4 py-2 border border-gray-600">ModuleLotID</th>
                <th className="px-4 py-2 border border-gray-600">INV Loc</th>
                <th className="px-4 py-2 border border-gray-600">CURRENT QTY</th>
                <th className="px-4 py-2 border border-gray-600">MODULE ASM SITE</th>
                <th className="px-4 py-2 border border-gray-600">DESIGN ID</th>
                <th className="px-4 py-2 border border-gray-600">MODULE DENSITY</th>
                <th className="px-4 py-2 border border-gray-600">MODULE FORM FACTOR</th>
                <th className="px-4 py-2 border border-gray-600">PMIC SUPPLIER</th>
                <th className="px-4 py-2 border border-gray-600">PCB DESIGN ID</th>
                <th className="px-4 py-2 border border-gray-600">MODULE SPEED</th>
                <th className="px-4 py-2 border border-gray-600">PRODUCT TECHNOLOGY</th>
              </tr>
            </thead>
            <tbody>
              {moduleLotInfo.map((row, idx) => (
                <tr key={idx} className="bg-gray-100 text-black">
                  <td className="floating-actions px-4 py-2">{row["ModuleLotID"]}</td>
                  <td className="floating-actions px-4 py-2">{row["Location"]}</td>
                  <td className="floating-actions px-4 py-2">{row["CURRENT QTY"]}</td>
                  <td className="floating-actions px-4 py-2">{row["MODULE ASM SITE"]}</td>
                  <td className="floating-actions px-4 py-2">{row["DESIGN ID"]}</td>
                  <td className="floating-actions px-4 py-2">{row["MODULE DENSITY"]}</td>
                  <td className="floating-actions px-4 py-2">{row["MODULE FORM FACTOR"]}</td>
                  <td className="floating-actions px-4 py-2">{row["PMIC SUPPLIER"]}</td>
                  <td className="floating-actions px-4 py-2">{row["PCB DESIGN ID"]}</td>
                  <td className="floating-actions px-4 py-2">{row["MODULE SPEED"]}</td>
                  <td className="floating-actions px-4 py-2">{row["PRODUCT TECHNOLOGY"]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex justify-between">
<div className="mt-4 flex justify-between">
  <Button type="button" onClick={handleSamplingPlanFetch}>Next</Button>
</div>
            
          </div>
        </div>
      )}
    
{showSamplingPlanPage && (
  <div className="mt-6">
    <h2 className="text-xl font-semibold mb-4">Sampling Plan</h2>
    {lotIds.map((lotId) => {
      const currentQty = moduleLotInfo.find((info) => info.ModuleLotID === lotId)?.["CURRENT QTY"] || 0;
      const rows = samplingPlanData[lotId] || [];
      const totalQty = rows.reduce((sum, row) => sum + Number(row.samplingQty || 0), 0);
      return (
        <div key={lotId} className="mb-8 border p-4 rounded-md">
          <h3 className="text-lg font-semibold mb-2">Lot ID: {lotId}</h3>
          <p className="mb-2">Current Qty: {currentQty}</p>
          <table className="min-w-full table-auto border border-gray-600 mb-4">
            <thead>
              <tr className="bg-gray-700 text-white">
                <th className="px-4 py-2 border border-gray-600">QA PROCESS NAME</th>
                <th className="px-4 py-2 border border-gray-600">Sampling Quantity</th>
                <th className="px-4 py-2 border border-gray-600">Test Type</th>
                <th className="px-4 py-2 border border-gray-600">Non-Std MAM Attr</th>
                <th className="px-4 py-2 border border-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={idx} className="bg-gray-100 text-black">
                  <td className="floating-actions px-4 py-2">
                    <select
                      value={row.qaProcessName}
                      onChange={(e) => {
                        const updated = [...rows];
                        updated[idx].qaProcessName = e.target.value;
                        setSamplingPlanData({ ...samplingPlanData, [lotId]: updated });
                      }}
                      className="w-full bg-white border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="">Select</option>
                      {qaProcessNames.map((name, i) => (
                        <option key={i} value={name}>{name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="floating-actions px-4 py-2">
                    <input
                      type="number"
                      value={row.samplingQty}
                      onChange={(e) => {
                        const updated = [...rows];
                        updated[idx].samplingQty = Number(e.target.value);
                        setSamplingPlanData({ ...samplingPlanData, [lotId]: updated });
                      }}
                      className="w-full bg-white border border-gray-300 rounded px-2 py-1"
                    />
                  </td>
                  <td className="floating-actions px-4 py-2">
                    <select
                      value={row.testType}
                      onChange={(e) => {
                        const updated = [...rows];
                        updated[idx].testType = e.target.value;
                        setSamplingPlanData({ ...samplingPlanData, [lotId]: updated });
                      }}
                      className="w-full bg-white border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="Standard">Standard</option>
                      <option value="Non-Standard">Non-Standard</option>
                    </select>
                  </td>
                  <td className="floating-actions px-4 py-2">
                    {row.testType === "Non-Standard" && (
                      <input
                        type="text"
                        value={row.nonStdAttr}
                        onChange={(e) => {
                          const updated = [...rows];
                          updated[idx].nonStdAttr = e.target.value;
                          setSamplingPlanData({ ...samplingPlanData, [lotId]: updated });
                        }}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-1"
                      />
                    )}
                  </td>
                  <td className="floating-actions px-4 py-2">
                    <button
                      type="button"
                      onClick={() => {
                        const updated = rows.filter((_, i) => i !== idx);
                        setSamplingPlanData({ ...samplingPlanData, [lotId]: updated });
                      }}
                      className="text-red-600 font-bold px-2"
                    >
                      X
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={() => {
                const updated = [...rows, {
                  qaProcessName: "",
                  samplingQty: 0,
                  testType: "Standard",
                  nonStdAttr: ""
                }];
                setSamplingPlanData({ ...samplingPlanData, [lotId]: updated });
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              + Add Row
            </button>
            {totalQty > currentQty && (
              <span className="text-red-600 font-semibold">Total Sampling Qty exceeds Current Qty!</span>
            )}
          </div>
        </div>
      );
    })}
  </div>
)}
</div>
  );
};

export default TaskRequestForm;
