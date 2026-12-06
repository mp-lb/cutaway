import type { SerializedWorkspace } from "../compile/SerializedWorkspace";

/** The example program new visitors start with. */
export const starterWorkspace: SerializedWorkspace = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: "cutaway_procedure",
        id: "starter-order-total",
        fields: {
          NAME: "orderTotal",
          INPUTS: "price: number, quantity: number",
        },
        inputs: {
          BODY: {
            block: {
              type: "variables_set",
              id: "starter-set-total",
              fields: { VAR: { id: "var-total" } },
              inputs: {
                VALUE: {
                  block: {
                    type: "math_arithmetic",
                    id: "starter-multiply",
                    fields: { OP: "MULTIPLY" },
                    inputs: {
                      A: {
                        block: {
                          type: "cutaway_input",
                          id: "starter-price",
                          fields: { NAME: "price" },
                        },
                      },
                      B: {
                        block: {
                          type: "cutaway_input",
                          id: "starter-quantity",
                          fields: { NAME: "quantity" },
                        },
                      },
                    },
                  },
                },
              },
              next: {
                block: {
                  type: "controls_if",
                  id: "starter-if-big",
                  inputs: {
                    IF0: {
                      block: {
                        type: "logic_compare",
                        id: "starter-compare",
                        fields: { OP: "GT" },
                        inputs: {
                          A: {
                            block: {
                              type: "variables_get",
                              id: "starter-get-total-1",
                              fields: { VAR: { id: "var-total" } },
                            },
                          },
                          B: {
                            block: {
                              type: "math_number",
                              id: "starter-100",
                              fields: { NUM: 100 },
                            },
                          },
                        },
                      },
                    },
                    DO0: {
                      block: {
                        type: "cutaway_log",
                        id: "starter-log",
                        inputs: {
                          VALUE: {
                            block: {
                              type: "text",
                              id: "starter-log-text",
                              fields: { TEXT: "Big order, 10% off" },
                            },
                          },
                        },
                        next: {
                          block: {
                            type: "variables_set",
                            id: "starter-discount",
                            fields: { VAR: { id: "var-total" } },
                            inputs: {
                              VALUE: {
                                block: {
                                  type: "math_arithmetic",
                                  id: "starter-discount-multiply",
                                  fields: { OP: "MULTIPLY" },
                                  inputs: {
                                    A: {
                                      block: {
                                        type: "variables_get",
                                        id: "starter-get-total-2",
                                        fields: { VAR: { id: "var-total" } },
                                      },
                                    },
                                    B: {
                                      block: {
                                        type: "math_number",
                                        id: "starter-0.9",
                                        fields: { NUM: 0.9 },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                  next: {
                    block: {
                      type: "cutaway_return",
                      id: "starter-return-total",
                      inputs: {
                        VALUE: {
                          block: {
                            type: "variables_get",
                            id: "starter-get-total-3",
                            fields: { VAR: { id: "var-total" } },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        x: 40,
        y: 40,
      },
      {
        type: "cutaway_procedure",
        id: "starter-count-to",
        fields: { NAME: "countTo", INPUTS: "n: number" },
        inputs: {
          BODY: {
            block: {
              type: "variables_set",
              id: "starter-set-numbers",
              fields: { VAR: { id: "var-numbers" } },
              inputs: {
                VALUE: {
                  block: { type: "lists_create_empty", id: "starter-empty" },
                },
              },
              next: {
                block: {
                  type: "variables_set",
                  id: "starter-set-i",
                  fields: { VAR: { id: "var-i" } },
                  inputs: {
                    VALUE: {
                      block: {
                        type: "math_number",
                        id: "starter-1",
                        fields: { NUM: 1 },
                      },
                    },
                  },
                  next: {
                    block: {
                      type: "controls_repeat_ext",
                      id: "starter-repeat",
                      inputs: {
                        TIMES: {
                          block: {
                            type: "cutaway_input",
                            id: "starter-n",
                            fields: { NAME: "n" },
                          },
                        },
                        DO: {
                          block: {
                            type: "cutaway_list_add",
                            id: "starter-add",
                            fields: { VAR: { id: "var-numbers" } },
                            inputs: {
                              ITEM: {
                                block: {
                                  type: "variables_get",
                                  id: "starter-get-i",
                                  fields: { VAR: { id: "var-i" } },
                                },
                              },
                            },
                            next: {
                              block: {
                                type: "math_change",
                                id: "starter-change-i",
                                fields: { VAR: { id: "var-i" } },
                                inputs: {
                                  DELTA: {
                                    block: {
                                      type: "math_number",
                                      id: "starter-step",
                                      fields: { NUM: 1 },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                      next: {
                        block: {
                          type: "cutaway_return",
                          id: "starter-return-numbers",
                          inputs: {
                            VALUE: {
                              block: {
                                type: "variables_get",
                                id: "starter-get-numbers",
                                fields: { VAR: { id: "var-numbers" } },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        x: 640,
        y: 40,
      },
    ],
  },
  variables: [
    { name: "total", id: "var-total" },
    { name: "numbers", id: "var-numbers" },
    { name: "i", id: "var-i" },
  ],
};
